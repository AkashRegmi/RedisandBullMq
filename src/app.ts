import cors from 'cors'
import express from 'express'
import { globalErrorHandler } from './middlewares/error.middleware'
import authRouter from './routes/auth.routes'

const app = express()

app.use(cors())
app.use(express.json())

app.use('/api', authRouter)
app.use(globalErrorHandler)

export default app
