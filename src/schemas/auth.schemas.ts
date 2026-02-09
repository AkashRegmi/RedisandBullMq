import z from 'zod'
export const registerCustomerSchema = {
  body: z.object({
    fullName: z.string('Full name is required').min(2, 'Full name is required'),
    email: z.email('Invalid email address'),
    password: z
      .string('Password is required')
      .min(8, 'Password must be at least 8 characters')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
      ),
  }),
}

export const loginSchema = z.object({
  email: z.email('Invalid email address'),
  password: z
    .string('Password is required')
    .min(6, 'Password must be at least 6 characters'),
})

export type RegisterCustomerDTO = z.infer<typeof registerCustomerSchema.body>
export type LoginDTO = z.infer<typeof loginSchema>
