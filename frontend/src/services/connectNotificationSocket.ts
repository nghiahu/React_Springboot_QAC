import SockJS from "sockjs-client"
import { Client } from "@stomp/stompjs"

let stompClient: Client | null = null

export const connectNotificationSocket = (
  onMessage: (data: any) => void
) => {
  const token = localStorage.getItem("accessToken")

  stompClient = new Client({
    webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
    connectHeaders: token
      ? { Authorization: `Bearer ${token}` }
      : {},
    reconnectDelay: 5000,

    debug: (str) => console.log("STOMP:", str),

    onConnect: () => {
      stompClient?.subscribe("/topic/admin/notifications", (message) => {
        onMessage(JSON.parse(message.body))
      })
    },

    onStompError: (frame) => {
      console.error("Broker error:", frame.headers["message"])
    },

    onWebSocketError: (err) => {
      console.error("WebSocket error", err)
    }
  })

  stompClient.activate()
}
