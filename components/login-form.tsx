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

interface LoginFormProps extends React.ComponentProps<"div"> {
  email: string
  password: string
  onEmailChange: (value: string) => void
  onPasswordChange: (value: string) => void
  onSubmit: (e: React.FormEvent) => void
  error?: string
  loading?: boolean
}

export function LoginForm({
  className,
  email,
  password,
  onEmailChange,
  onPasswordChange,
  onSubmit,
  error,
  loading,
  ...props
}: LoginFormProps) {
  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="border-2 border-gray-300">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-black">Login to your account</CardTitle>
          <CardDescription className="text-gray-700">
            Enter your email below to login to your account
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
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#4B9CD3] hover:bg-[#3A7BA8] text-white font-semibold py-3"
                >
                  {loading ? "Signing in..." : "Login"}
                </Button>
                <FieldDescription className="text-center text-gray-700">
                  Don&apos;t have an account? <a href="/signup" className="font-medium text-[#4B9CD3] hover:text-[#3A7BA8] transition-colors">Sign up</a>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
