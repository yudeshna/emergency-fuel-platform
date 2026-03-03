"use client"

import React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { useAuth } from "@/lib/auth-context"
import { useFuel, type FuelType, type OrderStatus } from "@/lib/fuel-context"
import {
  Fuel,
  MapPin,
  Clock,
  CheckCircle2,
  Truck,
  AlertTriangle,
  LogOut,
  Plus,
  Minus,
  X,
  History,
  Navigation,
  AlertCircle,
  Flag,
  Phone,
} from "lucide-react"

function getStatusBadge(status: OrderStatus) {
  const statusConfig: Record<OrderStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    requested: { label: "Requested", variant: "secondary" },
    accepted: { label: "Accepted", variant: "default" },
    out_for_delivery: { label: "Out for Delivery", variant: "default" },
    delivered: { label: "Delivered", variant: "outline" },
    rejected: { label: "Rejected", variant: "destructive" },
    cancelled: { label: "Cancelled", variant: "destructive" },
  }
  const config = statusConfig[status]
  return <Badge variant={config.variant}>{config.label}</Badge>
}

function getStatusIcon(status: OrderStatus) {
  const icons: Record<OrderStatus, React.ReactNode> = {
    requested: <Clock className="h-4 w-4 text-muted-foreground" />,
    accepted: <CheckCircle2 className="h-4 w-4 text-primary" />,
    out_for_delivery: <Truck className="h-4 w-4 text-accent" />,
    delivered: <CheckCircle2 className="h-4 w-4 text-primary" />,
    rejected: <X className="h-4 w-4 text-destructive" />,
    cancelled: <X className="h-4 w-4 text-muted-foreground" />,
  }
  return icons[status]
}

export function UserDashboard() {
  const { user, logout } = useAuth()
  const { orders, createOrder, cancelOrder, systemSettings } = useFuel()
  const [showRequestForm, setShowRequestForm] = useState(false)
  const [fuelType, setFuelType] = useState<FuelType>("petrol")
  const [quantity, setQuantity] = useState(1)
  const [location, setLocation] = useState("NH-48, Near Milestone 52, Gurgaon")
  const [landmark, setLandmark] = useState("")
  const [emergencyConfirmed, setEmergencyConfirmed] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [lastOrderOtp, setLastOrderOtp] = useState<string | null>(null)
  const [reportDialogOpen, setReportDialogOpen] = useState(false)
  const [reportIssue, setReportIssue] = useState("")
  const [reportSubmitted, setReportSubmitted] = useState(false)

  const userOrders = orders.filter((o) => o.userId === user?.id || o.userId === "demo-user")
  const activeOrder = userOrders.find((o) => 
    o.status !== "delivered" && o.status !== "rejected" && o.status !== "cancelled"
  )

  const handleSubmitRequest = async () => {
    if (!user || !emergencyConfirmed) return
    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    const newOrder = createOrder({
      userId: user.id,
      userName: user.name,
      userPhone: user.phone,
      fuelType,
      quantity,
      location,
      landmark,
    })
    setLastOrderOtp(newOrder.deliveryOtp || null)
    setIsSubmitting(false)
    setShowRequestForm(false)
    setEmergencyConfirmed(false)
    setLandmark("")
  }

  const handleCancelOrder = async () => {
    if (!activeOrder) return
    const success = cancelOrder(activeOrder.id)
    if (success) {
      setLastOrderOtp(null)
    }
  }

  const handleReportSubmit = () => {
    setReportSubmitted(true)
    setTimeout(() => {
      setReportDialogOpen(false)
      setReportIssue("")
      setReportSubmitted(false)
    }, 2000)
  }

  const incrementQuantity = () => {
    if (quantity < systemSettings.maxFuelQuantity) {
      setQuantity((prev) => Math.min(prev + 0.5, systemSettings.maxFuelQuantity))
    }
  }

  const decrementQuantity = () => {
    if (quantity > systemSettings.minFuelQuantity) {
      setQuantity((prev) => Math.max(prev - 0.5, systemSettings.minFuelQuantity))
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-primary rounded-lg">
              <Fuel className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-semibold text-foreground">FuelAid</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">Hi, {user?.name.split(" ")[0]}</span>
            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Prototype Banner */}
        <div className="bg-accent/10 border border-accent/30 rounded-lg p-3 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-accent shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-foreground">Prototype - Academic Project</p>
            <p className="text-muted-foreground">Emergency assistance only. Authentication is simulated.</p>
          </div>
        </div>

        {/* Current Location Card */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              Your Current Location
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <Input 
                  value={location} 
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Enter your location"
                  className="mb-1"
                />
                <p className="text-xs text-muted-foreground">Simulated GPS location - Edit as needed</p>
              </div>
              <Button variant="outline" size="sm" className="bg-transparent shrink-0">
                <Navigation className="h-4 w-4 mr-1" />
                Detect
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Active Order Status */}
        {activeOrder && (
          <Card className="border-primary/30 bg-primary/5">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Active Order</CardTitle>
                {getStatusBadge(activeOrder.status)}
              </div>
              <CardDescription>Order #{activeOrder.id.slice(-6).toUpperCase()}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Status Timeline */}
              <div className="flex items-center justify-between py-2">
                {(["requested", "accepted", "out_for_delivery", "delivered"] as OrderStatus[]).map((step, index) => {
                  const isActive = ["requested", "accepted", "out_for_delivery", "delivered"].indexOf(activeOrder.status) >= index
                  return (
                    <div key={step} className="flex flex-col items-center flex-1">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {getStatusIcon(step)}
                      </div>
                      <span className="text-xs mt-1 text-center capitalize text-muted-foreground">
                        {step.replace("_", " ")}
                      </span>
                    </div>
                  )
                })}
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Fuel Type</p>
                  <p className="font-medium capitalize text-foreground">{activeOrder.fuelType}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Quantity</p>
                  <p className="font-medium text-foreground">{activeOrder.quantity} Liters</p>
                </div>
                {activeOrder.estimatedTime && (
                  <div>
                    <p className="text-muted-foreground">Est. Delivery</p>
                    <p className="font-medium text-foreground">{activeOrder.estimatedTime}</p>
                  </div>
                )}
              </div>

              {activeOrder.vendorName && (
                <div className="pt-2 border-t border-border">
                  <p className="text-sm text-muted-foreground">Assigned Vendor</p>
                  <p className="font-medium text-foreground">{activeOrder.vendorName}</p>
                </div>
              )}

              {lastOrderOtp && activeOrder.status !== "delivered" && (
                <div className="bg-accent/10 border border-accent/30 rounded-lg p-3">
                  <p className="text-sm font-medium text-foreground">Delivery OTP</p>
                  <p className="text-2xl font-bold tracking-widest text-accent">{lastOrderOtp}</p>
                  <p className="text-xs text-muted-foreground">Share this with the delivery person</p>
                </div>
              )}

              {/* Cancel Button - Only visible before acceptance */}
              {activeOrder.status === "requested" && (
                <Button 
                  variant="destructive" 
                  className="w-full"
                  onClick={handleCancelOrder}
                >
                  <X className="h-4 w-4 mr-2" />
                  Cancel Request
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Report Issue for delivered orders */}
        {userOrders.some((o) => o.status === "delivered") && (
          <Dialog open={reportDialogOpen} onOpenChange={setReportDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full bg-transparent">
                <Flag className="h-4 w-4 mr-2" />
                Report an Issue with Recent Delivery
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Report Issue</DialogTitle>
                <DialogDescription>
                  Describe the problem you faced with your recent delivery
                </DialogDescription>
              </DialogHeader>
              {reportSubmitted ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="h-12 w-12 text-primary mx-auto mb-3" />
                  <p className="font-medium text-foreground">Report Submitted</p>
                  <p className="text-sm text-muted-foreground">We will review and get back to you</p>
                </div>
              ) : (
                <>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Issue Description</Label>
                      <Textarea
                        placeholder="Describe the issue..."
                        value={reportIssue}
                        onChange={(e) => setReportIssue(e.target.value)}
                        rows={4}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Contact Phone</Label>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Phone className="h-4 w-4" />
                        {user?.phone}
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setReportDialogOpen(false)} className="bg-transparent">
                      Cancel
                    </Button>
                    <Button onClick={handleReportSubmit} disabled={!reportIssue.trim()}>
                      Submit Report
                    </Button>
                  </DialogFooter>
                </>
              )}
            </DialogContent>
          </Dialog>
        )}

        {/* Request Fuel Button or Form */}
        {!activeOrder && !showRequestForm && (
          <Card className="border-2 border-dashed border-primary/30 bg-primary/5">
            <CardContent className="py-8 text-center">
              <div className="p-3 bg-primary/10 rounded-full w-fit mx-auto mb-4">
                <AlertTriangle className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Need Emergency Fuel?</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Request fuel delivery to your current location
              </p>
              <Button onClick={() => setShowRequestForm(true)} size="lg">
                <Plus className="h-5 w-5 mr-2" />
                Request Emergency Fuel
              </Button>
            </CardContent>
          </Card>
        )}

        {showRequestForm && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Request Fuel</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setShowRequestForm(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <CardDescription>Fill in the details for emergency fuel delivery</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Fuel Type Selection */}
              <div className="space-y-2">
                <Label>Fuel Type</Label>
                <Select value={fuelType} onValueChange={(v) => setFuelType(v as FuelType)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="petrol">Petrol</SelectItem>
                    <SelectItem value="diesel">Diesel</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Quantity Selector with Slider & +/- Buttons */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Quantity (Liters)</Label>
                  <span className="text-sm text-muted-foreground">
                    Min: {systemSettings.minFuelQuantity}L | Max: {systemSettings.maxFuelQuantity}L
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <Button 
                    variant="outline" 
                    size="icon" 
                    onClick={decrementQuantity}
                    disabled={quantity <= systemSettings.minFuelQuantity}
                    className="bg-transparent"
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <div className="flex-1">
                    <Slider
                      value={[quantity]}
                      onValueChange={(value) => setQuantity(value[0])}
                      min={systemSettings.minFuelQuantity}
                      max={systemSettings.maxFuelQuantity}
                      step={0.5}
                      className="w-full"
                    />
                  </div>
                  <Button 
                    variant="outline" 
                    size="icon" 
                    onClick={incrementQuantity}
                    disabled={quantity >= systemSettings.maxFuelQuantity}
                    className="bg-transparent"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="text-center">
                  <span className="text-2xl font-bold text-primary">{quantity}</span>
                  <span className="text-lg text-muted-foreground ml-1">Liters</span>
                </div>
              </div>

              {/* Address & Landmark */}
              <div className="space-y-2">
                <Label>Delivery Address</Label>
                <Input value={location} onChange={(e) => setLocation(e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label>Landmark (Optional)</Label>
                <Input 
                  value={landmark} 
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="e.g., Near highway dhaba, opposite toll booth"
                />
              </div>

              {/* Safety Warning */}
              <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3">
                <div className="flex gap-2">
                  <AlertTriangle className="h-5 w-5 text-destructive shrink-0" />
                  <div className="text-sm">
                    <p className="font-medium text-foreground mb-1">Safety Warning</p>
                    <p className="text-muted-foreground">
                      Fuel delivery is subject to safety regulations. Please ensure you are in a safe, 
                      well-ventilated area and away from ignition sources.
                    </p>
                  </div>
                </div>
              </div>

              {/* Safety Constraints */}
              <div className="bg-muted rounded-lg p-3 space-y-2">
                <h4 className="font-medium text-sm text-foreground">Safety Guidelines</h4>
                <ul className="text-xs text-muted-foreground space-y-1">
                  {systemSettings.safetyRules.map((rule, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle2 className="h-3 w-3 mt-0.5 text-primary shrink-0" />
                      {rule}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Emergency Confirmation */}
              <div className="flex items-start gap-2 p-3 border border-border rounded-lg">
                <Checkbox
                  id="emergency"
                  checked={emergencyConfirmed}
                  onCheckedChange={(checked) => setEmergencyConfirmed(checked as boolean)}
                />
                <Label htmlFor="emergency" className="text-sm leading-tight cursor-pointer">
                  I confirm this is a genuine emergency situation and I need fuel assistance. 
                  I understand this service is for emergency use only.
                </Label>
              </div>

              <Button
                className="w-full"
                onClick={handleSubmitRequest}
                disabled={!emergencyConfirmed || isSubmitting}
              >
                {isSubmitting ? "Submitting Request..." : "Submit Request"}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Order History */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <History className="h-4 w-4" />
              Order History
            </CardTitle>
          </CardHeader>
          <CardContent>
            {userOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No previous orders</p>
            ) : (
              <div className="space-y-3">
                {userOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      {getStatusIcon(order.status)}
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {order.quantity}L {order.fuelType.charAt(0).toUpperCase() + order.fuelType.slice(1)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {order.createdAt.toLocaleDateString()} - {order.location.slice(0, 30)}...
                        </p>
                      </div>
                    </div>
                    {getStatusBadge(order.status)}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
