import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Register() {
  const nav = useNavigate()
  useEffect(() => {
    // Redirect to login — registration is removed
    nav('/login', { replace: true })
  }, [nav])

  return null
}
