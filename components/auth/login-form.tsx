"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth, type UserRole } from "@/lib/auth-context"
import { Fuel, User, Store, Shield, ArrowRight, Phone, Mail, AlertTriangle } from "lucide-react"

export function LoginForm() {
  const { login } = useAuth()
  const [selectedRole, setSelectedRole] = useState<UserRole>("user")
  const [loginMethod, setLoginMethod] = useState<"email" | "phone">("phone")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [otp, setOtp] = useState("")
  const [step, setStep] = useState<"credentials" | "otp">("credentials")
  const [isLoading, setIsLoading] = useState(false)

  const handleSendOtp = async () => {
    setIsLoading(true)
    // Simulate OTP sending
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsLoading(false)
    setStep("otp")
  }

  const handleVerifyOtp = async () => {
    setIsLoading(true)
    // Simulate OTP verification
    await new Promise((resolve) => setTimeout(resolve, 1000))
    login(loginMethod === "email" ? email : phone, selectedRole)
    setIsLoading(false)
  }

  const roleOptions = [
    {
      value: "user" as UserRole,
      label: "Customer",
      description: "Request emergency fuel",
      icon: User,
    },
    {
      value: "vendor" as UserRole,
      label: "Petrol Bunk",
      description: "Fulfill fuel requests",
      icon: Store,
    },
    {
      value: "admin" as UserRole,
      label: "Admin",
      description: "Manage platform",
      icon: Shield,
    },
  ]

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Logo and Branding */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <div className="p-2 bg-primary rounded-lg">
              <Fuel className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">FuelAid</h1>
          </div>
          <p className="text-muted-foreground">Emergency Fuel Assistance Platform</p>
        </div>

        {/* Role Selection */}
        <Card className="border-border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Select your role</CardTitle>
            <CardDescription>Choose how you want to access the platform</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              {roleOptions.map((role) => (
                <button
                  key={role.value}
                  type="button"
                  onClick={() => setSelectedRole(role.value)}
                  className={`flex flex-col items-center p-3 rounded-lg border-2 transition-all ${
                    selectedRole === role.value
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-muted-foreground/30"
                  }`}
                >
                  <role.icon
                    className={`h-6 w-6 mb-1 ${selectedRole === role.value ? "text-primary" : "text-muted-foreground"}`}
                  />
                  <span
                    className={`text-sm font-medium ${selectedRole === role.value ? "text-primary" : "text-foreground"}`}
                  >
                    {role.label}
                  </span>
                  <span className="text-xs text-muted-foreground text-center mt-0.5">{role.description}</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Login Form */}
        <Card className="border-border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">
              {step === "credentials" ? "Sign in to your account" : "Verify OTP"}
            </CardTitle>
            <CardDescription>
              {step === "credentials"
                ? "Enter your phone number or email to receive an OTP"
                : `We've sent a verification code to your ${loginMethod}`}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {step === "credentials" ? (
              <>
                <Tabs value={loginMethod} onValueChange={(v) => setLoginMethod(v as "email" | "phone")}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="phone" className="gap-1.5">
                      <Phone className="h-4 w-4" />
                      Phone
                    </TabsTrigger>
                    <TabsTrigger value="email" className="gap-1.5">
                      <Mail className="h-4 w-4" />
                      Email
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="phone" className="mt-3">
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                  </TabsContent>
                  <TabsContent value="email" className="mt-3">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </TabsContent>
                </Tabs>
                <Button
                  className="w-full"
                  onClick={handleSendOtp}
                  disabled={isLoading || (!phone && !email)}
                >
                  {isLoading ? "Sending OTP..." : "Continue"}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="otp">Enter OTP</Label>
                  <Input
                    id="otp"
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="text-center text-lg tracking-widest"
                  />
                  <p className="text-xs text-muted-foreground text-center">
                    For demo, enter any 6 digits to proceed
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1 bg-transparent" onClick={() => setStep("credentials")}>
                    Back
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={handleVerifyOtp}
                    disabled={isLoading || otp.length < 4}
                  >
                    {isLoading ? "Verifying..." : "Verify & Login"}
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Disclaimer */}
        <div className="bg-accent/10 border border-accent/30 rounded-lg p-3">
          <div className="flex gap-2">
            <AlertTriangle className="h-5 w-5 text-accent shrink-0" />
            <div className="text-xs text-muted-foreground">
              <p className="font-medium text-foreground mb-1">Prototype Disclaimer</p>
              <p>
                This is a functional prototype for validation and demonstration purposes. No real payments or
                government integrations are involved.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
