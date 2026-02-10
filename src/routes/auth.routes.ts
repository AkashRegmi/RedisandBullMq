import { Router } from 'express'
import { AuthController } from '../controllers/auth.controller'
import {
  uploadErrorHandler,
  uploadFields,
  uploadSingle,
} from '../middlewares/upload.middleware'
import { validateRequest } from '../middlewares/validateRequest.middleware'
import { registerCustomerSchema } from '../schemas/auth.schemas'

const router = Router()

router.post(
  '/auth/customer/register',
 uploadSingle('pdf'),
  uploadErrorHandler,
  validateRequest(registerCustomerSchema),
  AuthController.signupCustomer,
)

export default router
