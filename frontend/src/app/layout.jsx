import './globals.css'

export const metadata = {
  title: 'SQL Practice App',
  description: 'Practice SQL queries with AI-generated questions'
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

