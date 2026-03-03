"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { useAuth } from "@/lib/auth-context"
import { useFuel, type OrderStatus, type VendorStatus } from "@/lib/fuel-context"
import {
  Fuel,
  MapPin,
  Clock,
  CheckCircle2,
  Truck,
  LogOut,
  X,
  Phone,
  AlertCircle,
  Package,
  FileText,
  Shield,
  Users,
  Ban,
  Building,
} from "lucide-react"

function getStatusBadge(status: OrderStatus) {
  const statusConfig: Record<OrderStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    requested: { label: "Pending", variant: "secondary" },
    accepted: { label: "Accepted", variant: "default" },
    out_for_delivery: { label: "Out for Delivery", variant: "default" },
    delivered: { label: "Delivered", variant: "outline" },
    rejected: { label: "Rejected", variant: "destructive" },
    cancelled: { label: "Cancelled", variant: "destructive" },
  }
  const config = statusConfig[status]
  return <Badge variant={config.variant}>{config.label}</Badge>
}

function getVendorStatusBadge(status: VendorStatus) {
  const statusConfig: Record<VendorStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    pending: { label: "Pending Approval", variant: "secondary" },
    approved: { label: "Verified", variant: "default" },
    blocked: { label: "Blocked", variant: "destructive" },
  }
  const config = statusConfig[status]
  return <Badge variant={config.variant}>{config.label}</Badge>
}

export function VendorDashboard() {
  const { user, logout } = useAuth()
  const { orders, petrolBunks, updateOrderStatus, confirmDelivery, rejectOrder, setDeliveryType, registerVendor, systemSettings } = useFuel()
  const [isAvailable, setIsAvailable] = useState(true)
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({})
  const [processingOrders, setProcessingOrders] = useState<Record<string, boolean>>({})
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false)
  const [selectedOrderForReject, setSelectedOrderForReject] = useState<string | null>(null)
  const [rejectionReason, setRejectionReason] = useState("")
  const [deliveryTypeDialog, setDeliveryTypeDialog] = useState(false)
  const [selectedOrderForDelivery, setSelectedOrderForDelivery] = useState<string | null>(null)
  const [selectedDeliveryType, setSelectedDeliveryType] = useState<"self" | "partner">("self")
  
  // Registration state
  const [showRegistration, setShowRegistration] = useState(false)
  const [regForm, setRegForm] = useState({
    name: "",
    licenseNumber: "",
    address: "",
    serviceArea: "",
    contactPhone: "",
    contactEmail: "",
  })

  // Mock vendor data - in real app would come from auth/backend
  const currentVendor = petrolBunks.find((b) => b.id === "pb-1") || {
    id: "pb-1",
    name: "Highway Fuel Station",
    licenseNumber: "PB/2024/HRY/001245",
    address: "NH-48, Km 45, Near Toll Plaza",
    serviceArea: "Gurgaon Highway Region",
    contactPhone: "+91 98765 00001",
    contactEmail: "highway@fuelstation.com",
    distance: "2.3 km",
    isAvailable: true,
    status: "approved" as VendorStatus,
    dailyOrderLimit: 20,
    ordersToday: 5,
    registeredAt: new Date("2024-12-01"),
  }

  const vendorId = currentVendor.id
  const vendorName = currentVendor.name

  const pendingOrders = orders.filter((o) => o.status === "requested")
  const myOrders = orders.filter((o) => o.vendorId === vendorId)
  const activeOrders = myOrders.filter((o) => o.status === "accepted" || o.status === "out_for_delivery")
  const remainingDailyOrders = systemSettings.maxDailyOrdersPerVendor - currentVendor.ordersToday

  const handleAccept = async (orderId: string) => {
    setSelectedOrderForDelivery(orderId)
    setDeliveryTypeDialog(true)
  }

  const handleConfirmAccept = async () => {
    if (!selectedOrderForDelivery) return
    setProcessingOrders((prev) => ({ ...prev, [selectedOrderForDelivery]: true }))
    await new Promise((resolve) => setTimeout(resolve, 800))
    setDeliveryType(selectedOrderForDelivery, selectedDeliveryType)
    updateOrderStatus(selectedOrderForDelivery, "accepted", vendorId, vendorName)
    setProcessingOrders((prev) => ({ ...prev, [selectedOrderForDelivery]: false }))
    setDeliveryTypeDialog(false)
    setSelectedOrderForDelivery(null)
  }

  const openRejectDialog = (orderId: string) => {
    setSelectedOrderForReject(orderId)
    setRejectionReason("")
    setRejectDialogOpen(true)
  }

  const handleConfirmReject = async () => {
    if (!selectedOrderForReject || !rejectionReason.trim()) return
    setProcessingOrders((prev) => ({ ...prev, [selectedOrderForReject]: true }))
    await new Promise((resolve) => setTimeout(resolve, 500))
    rejectOrder(selectedOrderForReject, rejectionReason)
    setProcessingOrders((prev) => ({ ...prev, [selectedOrderForReject]: false }))
    setRejectDialogOpen(false)
    setSelectedOrderForReject(null)
  }

  const handleOutForDelivery = async (orderId: string) => {
    setProcessingOrders((prev) => ({ ...prev, [orderId]: true }))
    await new Promise((resolve) => setTimeout(resolve, 500))
    updateOrderStatus(orderId, "out_for_delivery")
    setProcessingOrders((prev) => ({ ...prev, [orderId]: false }))
  }

  const handleConfirmDelivery = async (orderId: string) => {
    const otp = otpInputs[orderId]
    if (!otp) return
    setProcessingOrders((prev) => ({ ...prev, [orderId]: true }))
    await new Promise((resolve) => setTimeout(resolve, 500))
    const success = confirmDelivery(orderId, otp)
    if (!success) {
      alert("Invalid OTP. Please try again.")
    }
    setProcessingOrders((prev) => ({ ...prev, [orderId]: false }))
    setOtpInputs((prev) => ({ ...prev, [orderId]: "" }))
  }

  const handleRegistration = () => {
    registerVendor({
      ...regForm,
      distance: "N/A",
      isAvailable: false,
      dailyOrderLimit: 20,
    })
    setShowRegistration(false)
    setRegForm({
      name: "",
      licenseNumber: "",
      address: "",
      serviceArea: "",
      contactPhone: "",
      contactEmail: "",
    })
  }

  // Check for suspicious repeated requests (mock check)
  const suspiciousRequests = pendingOrders.filter((o) => o.isFlagged)

  if (currentVendor.status === "blocked") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="py-8 text-center">
            <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Ban className="h-8 w-8 text-destructive" />
            </div>
            <h2 className="text-xl font-semibold text-foreground mb-2">Account Blocked</h2>
            <p className="text-muted-foreground mb-4">
              Your vendor account has been blocked. Please contact support for assistance.
            </p>
            <Button variant="outline" onClick={logout} className="bg-transparent">
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </CardContent>
        </Card>
      </div>
    )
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
            <Badge variant="outline" className="ml-2">
              Vendor
            </Badge>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Registration Prompt for New Vendors */}
        {currentVendor.status === "pending" && (
          <Card className="border-accent/30 bg-accent/5">
            <CardContent className="py-6">
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center shrink-0">
                  <Clock className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Registration Pending</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    Your registration is being reviewed by our admin team. You will be able to receive orders once approved.
                  </p>
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">License: {currentVendor.licenseNumber}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Vendor Status Card */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <Building className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-lg">{vendorName}</CardTitle>
                  <CardDescription>{currentVendor.address}</CardDescription>
                </div>
              </div>
              {getVendorStatusBadge(currentVendor.status)}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Availability Toggle */}
            {currentVendor.status === "approved" && (
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${isAvailable ? "bg-primary animate-pulse" : "bg-muted-foreground"}`} />
                  <div>
                    <Label htmlFor="availability" className="font-medium">
                      {isAvailable ? "Online - Accepting Orders" : "Offline - Not Accepting"}
                    </Label>
                    <p className="text-xs text-muted-foreground">Toggle your availability status</p>
                  </div>
                </div>
                <Switch
                  id="availability"
                  checked={isAvailable}
                  onCheckedChange={setIsAvailable}
                />
              </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-4 gap-3 text-center">
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-xl font-bold text-foreground">{pendingOrders.length}</p>
                <p className="text-xs text-muted-foreground">Pending</p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-xl font-bold text-foreground">{activeOrders.length}</p>
                <p className="text-xs text-muted-foreground">Active</p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-xl font-bold text-foreground">{myOrders.filter((o) => o.status === "delivered").length}</p>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-xl font-bold text-foreground">{remainingDailyOrders}</p>
                <p className="text-xs text-muted-foreground">Remaining</p>
              </div>
            </div>

            {/* Daily Limit Warning */}
            {remainingDailyOrders <= 3 && remainingDailyOrders > 0 && (
              <div className="flex items-center gap-2 p-2 bg-accent/10 rounded-lg text-sm">
                <AlertCircle className="h-4 w-4 text-accent" />
                <span className="text-muted-foreground">
                  Only {remainingDailyOrders} orders remaining for today
                </span>
              </div>
            )}

            {/* License Info */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shield className="h-4 w-4" />
              <span>License: {currentVendor.licenseNumber}</span>
            </div>
          </CardContent>
        </Card>

        {/* Register New Vendor Button */}
        {!showRegistration && currentVendor.status === "approved" && (
          <Button 
            variant="outline" 
            className="w-full bg-transparent" 
            onClick={() => setShowRegistration(true)}
          >
            <Building className="h-4 w-4 mr-2" />
            Register Another Station
          </Button>
        )}

        {/* Registration Form */}
        {showRegistration && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Register New Petrol Bunk</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setShowRegistration(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <CardDescription>Submit your petrol bunk for verification</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Bunk Name</Label>
                  <Input
                    placeholder="e.g., Highway Fuel Station"
                    value={regForm.name}
                    onChange={(e) => setRegForm((prev) => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>License Number</Label>
                  <Input
                    placeholder="e.g., PB/2024/XX/XXXXX"
                    value={regForm.licenseNumber}
                    onChange={(e) => setRegForm((prev) => ({ ...prev, licenseNumber: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Address</Label>
                <Input
                  placeholder="Full address of the petrol bunk"
                  value={regForm.address}
                  onChange={(e) => setRegForm((prev) => ({ ...prev, address: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label>Service Area</Label>
                <Input
                  placeholder="e.g., Gurgaon Highway Region"
                  value={regForm.serviceArea}
                  onChange={(e) => setRegForm((prev) => ({ ...prev, serviceArea: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Contact Phone</Label>
                  <Input
                    placeholder="+91 98765 XXXXX"
                    value={regForm.contactPhone}
                    onChange={(e) => setRegForm((prev) => ({ ...prev, contactPhone: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Contact Email</Label>
                  <Input
                    type="email"
                    placeholder="email@example.com"
                    value={regForm.contactEmail}
                    onChange={(e) => setRegForm((prev) => ({ ...prev, contactEmail: e.target.value }))}
                  />
                </div>
              </div>

              <div className="bg-muted rounded-lg p-3 text-sm text-muted-foreground">
                <p className="font-medium text-foreground mb-1">Verification Process</p>
                <p>After submission, our admin team will review your details and license. 
                   You will be notified once approved.</p>
              </div>

              <Button 
                className="w-full"
                onClick={handleRegistration}
                disabled={!regForm.name || !regForm.licenseNumber || !regForm.address}
              >
                Submit for Verification
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Suspicious Requests Alert */}
        {suspiciousRequests.length > 0 && isAvailable && currentVendor.status === "approved" && (
          <Card className="border-destructive/30 bg-destructive/5">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-destructive" />
                <CardTitle className="text-base">Flagged Requests</CardTitle>
              </div>
              <CardDescription>These requests have been flagged for review</CardDescription>
            </CardHeader>
            <CardContent>
              {suspiciousRequests.map((order) => (
                <div key={order.id} className="p-3 border border-destructive/20 rounded-lg mb-2 last:mb-0">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-foreground">{order.userName}</span>
                    <Badge variant="destructive">Flagged</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{order.flagReason}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Incoming Requests */}
        {isAvailable && currentVendor.status === "approved" && pendingOrders.filter((o) => !o.isFlagged).length > 0 && (
          <Card className="border-accent/30">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-accent" />
                <CardTitle className="text-lg">Incoming Requests</CardTitle>
              </div>
              <CardDescription>New emergency fuel requests nearby</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {pendingOrders.filter((o) => !o.isFlagged).map((order) => (
                <div
                  key={order.id}
                  className="p-4 border border-border rounded-lg space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-foreground">{order.userName}</p>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {order.userPhone}
                      </p>
                    </div>
                    <Badge variant="secondary">{order.fuelType.toUpperCase()}</Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-muted-foreground">Location</p>
                        <p className="font-medium text-foreground">{order.location}</p>
                        {order.landmark && (
                          <p className="text-xs text-muted-foreground">{order.landmark}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Package className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-muted-foreground">Quantity</p>
                        <p className="font-medium text-foreground">{order.quantity} Liters</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      className="flex-1 bg-transparent"
                      onClick={() => openRejectDialog(order.id)}
                      disabled={processingOrders[order.id]}
                    >
                      <X className="h-4 w-4 mr-1" />
                      Reject
                    </Button>
                    <Button
                      className="flex-1"
                      onClick={() => handleAccept(order.id)}
                      disabled={processingOrders[order.id] || remainingDailyOrders <= 0}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-1" />
                      Accept
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {isAvailable && currentVendor.status === "approved" && pendingOrders.length === 0 && (
          <Card className="border-dashed">
            <CardContent className="py-8 text-center">
              <Clock className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">No pending requests</p>
              <p className="text-sm text-muted-foreground">New requests will appear here</p>
            </CardContent>
          </Card>
        )}

        {!isAvailable && currentVendor.status === "approved" && (
          <Card className="border-dashed bg-muted/50">
            <CardContent className="py-8 text-center">
              <AlertCircle className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">You are currently offline</p>
              <p className="text-sm text-muted-foreground">Toggle availability to receive requests</p>
            </CardContent>
          </Card>
        )}

        {/* Active Orders */}
        {activeOrders.length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Truck className="h-5 w-5" />
                Active Orders
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {activeOrders.map((order) => (
                <div
                  key={order.id}
                  className="p-4 border border-border rounded-lg space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-foreground">{order.userName}</p>
                      <p className="text-sm text-muted-foreground">{order.location}</p>
                    </div>
                    {getStatusBadge(order.status)}
                  </div>

                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-foreground">
                      {order.quantity}L {order.fuelType.charAt(0).toUpperCase() + order.fuelType.slice(1)}
                    </span>
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {order.userPhone}
                    </span>
                    {order.deliveryType && (
                      <Badge variant="outline">
                        {order.deliveryType === "self" ? "Self Delivery" : "Partner Delivery"}
                      </Badge>
                    )}
                  </div>

                  {order.status === "accepted" && (
                    <Button
                      className="w-full"
                      onClick={() => handleOutForDelivery(order.id)}
                      disabled={processingOrders[order.id]}
                    >
                      <Truck className="h-4 w-4 mr-2" />
                      Mark as Out for Delivery
                    </Button>
                  )}

                  {order.status === "out_for_delivery" && (
                    <div className="space-y-2">
                      <Label>Enter Customer OTP to confirm delivery</Label>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Enter OTP"
                          value={otpInputs[order.id] || ""}
                          onChange={(e) =>
                            setOtpInputs((prev) => ({ ...prev, [order.id]: e.target.value }))
                          }
                          maxLength={4}
                        />
                        <Button
                          onClick={() => handleConfirmDelivery(order.id)}
                          disabled={processingOrders[order.id] || !otpInputs[order.id]}
                        >
                          <CheckCircle2 className="h-4 w-4 mr-1" />
                          Confirm
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Completed Orders */}
        {myOrders.filter((o) => o.status === "delivered").length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Completed Today</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {myOrders
                  .filter((o) => o.status === "delivered")
                  .map((order) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="h-4 w-4 text-primary" />
                        <div>
                          <p className="text-sm font-medium text-foreground">{order.userName}</p>
                          <p className="text-xs text-muted-foreground">
                            {order.quantity}L {order.fuelType}
                          </p>
                        </div>
                      </div>
                      {getStatusBadge(order.status)}
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Rejection Dialog */}
        <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reject Request</DialogTitle>
              <DialogDescription>
                Please provide a reason for rejecting this fuel request
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Rejection Reason</Label>
                <Select 
                  value={rejectionReason} 
                  onValueChange={setRejectionReason}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a reason" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Out of stock">Out of stock</SelectItem>
                    <SelectItem value="Location too far">Location too far</SelectItem>
                    <SelectItem value="Daily limit reached">Daily limit reached</SelectItem>
                    <SelectItem value="Unsafe conditions">Unsafe conditions reported</SelectItem>
                    <SelectItem value="Suspicious request">Suspicious request</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {rejectionReason === "Other" && (
                <div className="space-y-2">
                  <Label>Custom Reason</Label>
                  <Textarea 
                    placeholder="Please specify the reason..."
                    onChange={(e) => setRejectionReason(e.target.value)}
                  />
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setRejectDialogOpen(false)} className="bg-transparent">
                Cancel
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleConfirmReject}
                disabled={!rejectionReason.trim()}
              >
                Confirm Rejection
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delivery Type Dialog */}
        <Dialog open={deliveryTypeDialog} onOpenChange={setDeliveryTypeDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Assign Delivery</DialogTitle>
              <DialogDescription>
                Choose how this order will be delivered
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-3">
                <div
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedDeliveryType === "self" ? "border-primary bg-primary/5" : "border-border"
                  }`}
                  onClick={() => setSelectedDeliveryType("self")}
                >
                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium text-foreground">Self Delivery</p>
                      <p className="text-sm text-muted-foreground">
                        Your staff will deliver the fuel
                      </p>
                    </div>
                  </div>
                </div>
                <div
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedDeliveryType === "partner" ? "border-primary bg-primary/5" : "border-border"
                  }`}
                  onClick={() => setSelectedDeliveryType("partner")}
                >
                  <div className="flex items-center gap-3">
                    <Truck className="h-5 w-5 text-accent" />
                    <div>
                      <p className="font-medium text-foreground">Delivery Partner</p>
                      <p className="text-sm text-muted-foreground">
                        Assign to a delivery partner (simulated)
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeliveryTypeDialog(false)} className="bg-transparent">
                Cancel
              </Button>
              <Button onClick={handleConfirmAccept}>
                Accept Order
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  )
}
