import Link from 'next/link'
import React from 'react'

export default function Unauthorized() {
  return (
    <div>
        <h1>Unauthorized</h1>
        <p>You do not have permission to access this page.</p>
        <p>Please contact your administrator if you believe this is an error.</p>
        <p>Return to the <Link href="/">home page</Link>.</p>
    </div>
  )
}
