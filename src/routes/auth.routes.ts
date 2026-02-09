import { Router } from 'express'
import { AuthController } from '../controllers/auth.controller'
import { authenticate } from '../middlewares/auth.middleware'
import { validateRequest } from '../middlewares/validateRequest.middleware'
import { registerCustomerSchema } from '../schemas/auth.schemas'

const router = Router()

router.post(
  '/auth/customer/register',
  validateRequest(registerCustomerSchema),
  AuthController.signupCustomer,
)

export default router
