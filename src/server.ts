import { env } from 'node:process'
import app from './app'
import { connectDB } from './configs/db.config'
import { verifyEmailConnection } from './configs/email.config'

const startServer = async () => {
  await connectDB()
  await verifyEmailConnection()

  app.listen(env.PORT, () => {
    console.log(`Server running on http://localhost:${env.PORT}`)
  })
}
startServer()
