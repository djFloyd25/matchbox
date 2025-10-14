import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

interface SignupFormProps extends React.ComponentProps<"div"> {
  email: string
  password: string
  confirmPassword: string
  fullName: string
  onEmailChange: (value: string) => void
  onPasswordChange: (value: string) => void
  onConfirmPasswordChange: (value: string) => void
  onFullNameChange: (value: string) => void
  onSubmit: (e: React.FormEvent) => void
  error?: string
  loading?: boolean
}

export function SignupForm({
  className,
  email,
  password,
  confirmPassword,
  fullName,
  onEmailChange,
  onPasswordChange,
  onConfirmPasswordChange,
  onFullNameChange,
  onSubmit,
  error,
  loading,
  ...props
}: SignupFormProps) {
  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="border-2 border-gray-300">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-black">Create your account</CardTitle>
          <CardDescription className="text-gray-700">
            Enter your email below to create your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit}>
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-4 mb-4">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="name" className="text-gray-700 font-medium">Full Name</FieldLabel>
                <Input
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => onFullNameChange(e.target.value)}
                  required
                  className="border-gray-300"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="email" className="text-gray-700 font-medium">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  value={email}
                  onChange={(e) => onEmailChange(e.target.value)}
                  required
                  className="border-gray-300"
                />
              </Field>
              <Field>
                <Field className="grid grid-cols-2 gap-4">
                  <Field>
                    <FieldLabel htmlFor="password" className="text-gray-700 font-medium">Password</FieldLabel>
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => onPasswordChange(e.target.value)}
                      required
                      className="border-gray-300"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="confirm-password" className="text-gray-700 font-medium">
                      Confirm Password
                    </FieldLabel>
                    <Input
                      id="confirm-password"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => onConfirmPasswordChange(e.target.value)}
                      required
                      className="border-gray-300"
                    />
                  </Field>
                </Field>
                <FieldDescription className="text-gray-600">
                  Must be at least 8 characters long.
                </FieldDescription>
              </Field>
              <Field>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#4B9CD3] hover:bg-[#3A7BA8] text-white font-semibold py-3"
                >
                  {loading ? "Creating account..." : "Create Account"}
                </Button>
                <FieldDescription className="text-center text-gray-700">
                  Already have an account? <a href="/login" className="font-medium text-[#4B9CD3] hover:text-[#3A7BA8] transition-colors">Sign in</a>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
      <FieldDescription className="px-6 text-center text-gray-700">
        By clicking continue, you agree to our <a href="https://cdn.lexem.ai/TermsOfUse.html" target="_blank" rel="noopener noreferrer" className="font-medium text-gray-800 hover:text-black transition-colors underline">Terms of Use</a>{" "}
        and <a href="https://cdn.lexem.ai/PrivacyPolicy.html" target="_blank" rel="noopener noreferrer" className="font-medium text-gray-800 hover:text-black transition-colors underline">Privacy Policy</a>.
      </FieldDescription>
    </div>
  )
}
