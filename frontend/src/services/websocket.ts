import SockJS from 'sockjs-client'
import { Client } from '@stomp/stompjs'

/**
 * WebSocket service for real-time notifications using SockJS + STOMP
 */

export interface NotificationWSPayload {
  id: number
  senderId?: number
  senderUsername?: string
  receiverId?: number
  receiverUsername?: string
  message: string
  actionLink?: string
  type: string
  status: boolean
  createdAt: string
}

export class WebSocketService {
  private stompClient: Client | null = null
  private url: string
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 3000
  private messageHandlers: Map<string, Set<(data: any) => void>> = new Map()
  private subscriptions: Map<string, { unsubscribe: () => void }> = new Map()

  constructor(baseUrl?: string) {
    // Determine backend host: prefer VITE_API_URL, fallback to provided baseUrl, then current host
    const apiUrl = (import.meta as any).env?.VITE_API_URL || ''
    let protocol = window.location.protocol === 'https:' ? 'https:' : 'http:'
    let host = baseUrl || window.location.host

    try {
      if (apiUrl) {
        const parsed = new URL(apiUrl)
        protocol = parsed.protocol
        host = parsed.host
      }
    } catch (err) {
      console.warn('Invalid VITE_API_URL, falling back to window.location.host')
    }

    // SockJS endpoint (just /ws, NOT /ws/notifications)
    this.url = `${protocol}//${host}/ws`
  }

  /**
   * Connect to WebSocket server using SockJS + STOMP
   */
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

        // Use SockJS instead of raw WebSocket because backend has .withSockJS()
        const socket = new SockJS(this.url)

        this.stompClient = new Client({
          webSocketFactory: () => socket,
          // JWT in STOMP connectHeaders, NOT query params
          connectHeaders: {
            Authorization: token ? `Bearer ${token}` : '',
          },
          debug: (msg) => {
            console.log('[STOMP]', msg)
          },
          onConnect: () => {
            console.log('STOMP connected')
            this.reconnectAttempts = 0
            this.subscribeToNotifications()
            resolve()
          },
          onStompError: (error) => {
            console.error('STOMP error', error)
            reject(error)
          },
          onDisconnect: () => {
            console.log('STOMP disconnected')
            this.attemptReconnect()
          },
          // Auto reconnect with exponential backoff
          reconnectDelay: this.reconnectDelay,
        })

        this.stompClient.activate()
      } catch (err) {
        reject(err)
      }
    })
  }

  /**
   * Subscribe to notification destinations
   */
  private subscribeToNotifications(): void {
    if (!this.stompClient || !this.stompClient.connected) {
      console.warn('STOMP client not connected')
      return
    }

    try {
      // Subscribe to personal notifications queue: /user/queue/notifications
      // (Spring adds /user prefix for user-specific messages)
      const sub = this.stompClient.subscribe('/user/queue/notifications', (message) => {
        try {
          const payload = JSON.parse(message.body) as NotificationWSPayload
          this.handleNotification('notification', payload)
        } catch (err) {
          console.error('Failed to parse notification', err)
        }
      })

      this.subscriptions.set('notifications', sub)
    } catch (err) {
      console.error('Failed to subscribe to notifications', err)
    }
  }

  /**
   * Subscribe to a message type (legacy API for compatibility)
   */
  subscribe(type: string, handler: (data: any) => void): () => void {
    if (!this.messageHandlers.has(type)) {
      this.messageHandlers.set(type, new Set())
    }
    this.messageHandlers.get(type)!.add(handler)

    // Return unsubscribe function
    return () => {
      const handlers = this.messageHandlers.get(type)
      if (handlers) {
        handlers.delete(handler)
      }
    }
  }

  /**
   * Send message to server via STOMP
   */
  send(destination: string, body: any): void {
    if (this.stompClient && this.stompClient.connected) {
      this.stompClient.publish({
        destination,
        body: JSON.stringify(body),
      })
    } else {
      console.warn('STOMP client is not connected')
    }
  }

  /**
   * Disconnect from WebSocket
   */
  disconnect(): void {
    // Unsubscribe from all STOMP subscriptions
    this.subscriptions.forEach((sub) => {
      try {
        sub.unsubscribe()
      } catch (err) {
        console.error('Error unsubscribing', err)
      }
    })
    this.subscriptions.clear()

    // Deactivate STOMP client
    if (this.stompClient && this.stompClient.connected) {
      this.stompClient.deactivate()
    }
    this.stompClient = null
  }

  /**
   * Check if WebSocket is connected
   */
  isConnected(): boolean {
    return this.stompClient !== null && this.stompClient.connected
  }

  /**
   * Handle incoming notification
   */
  private handleNotification(type: string, data: NotificationWSPayload): void {
    const handlers = this.messageHandlers.get(type)
    if (handlers) {
      handlers.forEach((handler) => {
        try {
          handler(data)
        } catch (err) {
          console.error(`Error in WebSocket handler for type ${type}`, err)
        }
      })
    }
  }

  /**
   * Attempt to reconnect with exponential backoff
   */
  private attemptReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1)
      console.log(`Attempting to reconnect in ${delay}ms...`)
      setTimeout(() => {
        this.connect().catch((err) => {
          console.error('Reconnect failed', err)
        })
      }, delay)
    } else {
      console.error('Max reconnection attempts reached')
    }
  }
}

// Export singleton instance
export const wsService = new WebSocketService()
