"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { useAuth } from "@/lib/auth-context"
import { useFuel, type OrderStatus, type VendorStatus } from "@/lib/fuel-context"
import {
  Fuel,
  Users,
  Store,
  Package,
  Activity,
  LogOut,
  Search,
  MoreVertical,
  Ban,
  CheckCircle2,
  AlertTriangle,
  Flag,
  X,
  Settings,
  FileText,
  Clock,
  Shield,
  Eye,
  XCircle,
  Scroll,
} from "lucide-react"

function getStatusBadge(status: OrderStatus) {
  const statusConfig: Record<OrderStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    requested: { label: "Requested", variant: "secondary" },
    accepted: { label: "Accepted", variant: "default" },
    out_for_delivery: { label: "In Transit", variant: "default" },
    delivered: { label: "Delivered", variant: "outline" },
    rejected: { label: "Rejected", variant: "destructive" },
    cancelled: { label: "Cancelled", variant: "destructive" },
  }
  const config = statusConfig[status]
  return <Badge variant={config.variant}>{config.label}</Badge>
}

function getVendorStatusBadge(status: VendorStatus) {
  const statusConfig: Record<VendorStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    pending: { label: "Pending", variant: "secondary" },
    approved: { label: "Approved", variant: "default" },
    blocked: { label: "Blocked", variant: "destructive" },
  }
  const config = statusConfig[status]
  return <Badge variant={config.variant}>{config.label}</Badge>
}

interface MockUser {
  id: string
  name: string
  email: string
  phone: string
  type: "user" | "vendor"
  status: "active" | "blocked"
  joinedDate: string
  totalOrders: number
}

const mockUsers: MockUser[] = [
  { id: "u1", name: "Rahul Sharma", email: "rahul@example.com", phone: "+91 98765 43210", type: "user", status: "active", joinedDate: "2025-01-15", totalOrders: 3 },
  { id: "u2", name: "Priya Patel", email: "priya@example.com", phone: "+91 87654 32109", type: "user", status: "active", joinedDate: "2025-01-12", totalOrders: 1 },
  { id: "u3", name: "Amit Kumar", email: "amit@example.com", phone: "+91 76543 21098", type: "user", status: "blocked", joinedDate: "2025-01-10", totalOrders: 5 },
  { id: "u4", name: "Sneha Gupta", email: "sneha@example.com", phone: "+91 65432 10987", type: "user", status: "active", joinedDate: "2025-01-08", totalOrders: 2 },
]

export function AdminDashboard() {
  const { logout } = useAuth()
  const { 
    orders, 
    petrolBunks, 
    stats, 
    systemSettings, 
    activityLogs,
    flagOrder, 
    unflagOrder, 
    cancelOrderByAdmin,
    approveVendor,
    rejectVendor,
    blockVendor,
    unblockVendor,
    updateSystemSettings,
  } = useFuel()
  
  const [searchQuery, setSearchQuery] = useState("")
  const [users, setUsers] = useState(mockUsers)
  const [activeTab, setActiveTab] = useState("overview")
  
  // Dialog states
  const [viewVendorDialog, setViewVendorDialog] = useState(false)
  const [selectedVendor, setSelectedVendor] = useState<typeof petrolBunks[0] | null>(null)
  const [flagDialog, setFlagDialog] = useState(false)
  const [selectedOrderForFlag, setSelectedOrderForFlag] = useState<string | null>(null)
  const [flagReason, setFlagReason] = useState("")
  const [settingsDialog, setSettingsDialog] = useState(false)
  const [tempSettings, setTempSettings] = useState(systemSettings)

  const filteredOrders = orders.filter(
    (order) =>
      order.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.location.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const flaggedOrders = orders.filter((o) => o.isFlagged)
  const pendingVendors = petrolBunks.filter((b) => b.status === "pending")
  const activeOrders = orders.filter((o) => 
    o.status !== "delivered" && o.status !== "rejected" && o.status !== "cancelled"
  )

  const toggleUserStatus = (userId: string) => {
    setUsers((prev) =>
      prev.map((user) =>
        user.id === userId
          ? { ...user, status: user.status === "active" ? "blocked" : "active" }
          : user
      )
    )
  }

  const handleViewVendor = (vendor: typeof petrolBunks[0]) => {
    setSelectedVendor(vendor)
    setViewVendorDialog(true)
  }

  const handleFlagOrder = (orderId: string) => {
    setSelectedOrderForFlag(orderId)
    setFlagReason("")
    setFlagDialog(true)
  }

  const confirmFlagOrder = () => {
    if (selectedOrderForFlag && flagReason.trim()) {
      flagOrder(selectedOrderForFlag, flagReason)
      setFlagDialog(false)
      setSelectedOrderForFlag(null)
    }
  }

  const handleSaveSettings = () => {
    updateSystemSettings(tempSettings)
    setSettingsDialog(false)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-primary rounded-lg">
              <Fuel className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-semibold text-foreground">FuelAid</span>
            <Badge variant="secondary" className="ml-2">
              Admin
            </Badge>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => {
                setTempSettings(systemSettings)
                setSettingsDialog(true)
              }}
              className="bg-transparent"
            >
              <Settings className="h-4 w-4 mr-1" />
              Settings
            </Button>
            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.totalUsers}</p>
                  <p className="text-xs text-muted-foreground">Total Users</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-accent/10 rounded-lg">
                  <Store className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.totalVendors}</p>
                  <p className="text-xs text-muted-foreground">Petrol Bunks</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-muted rounded-lg">
                  <Package className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.totalOrders}</p>
                  <p className="text-xs text-muted-foreground">Total Orders</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Activity className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.activeOrders}</p>
                  <p className="text-xs text-muted-foreground">Active Orders</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-accent/10 rounded-lg">
                  <Clock className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.pendingVendors}</p>
                  <p className="text-xs text-muted-foreground">Pending Vendors</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-destructive/10 rounded-lg">
                  <Flag className="h-5 w-5 text-destructive" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.flaggedOrders}</p>
                  <p className="text-xs text-muted-foreground">Flagged</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-5 w-full max-w-2xl">
            <TabsTrigger value="overview">Orders</TabsTrigger>
            <TabsTrigger value="vendors">Vendors</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="flagged">Flagged</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
          </TabsList>

          {/* Orders Tab */}
          <TabsContent value="overview" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <CardTitle>Order Monitoring</CardTitle>
                    <CardDescription>Track all emergency fuel requests</CardDescription>
                  </div>
                  <div className="relative max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search orders..."
                      className="pl-9"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order ID</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Fuel</TableHead>
                        <TableHead>Vendor</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="w-[50px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredOrders.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                            No orders found
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredOrders.map((order) => (
                          <TableRow key={order.id} className={order.isFlagged ? "bg-destructive/5" : ""}>
                            <TableCell className="font-mono text-sm">
                              <div className="flex items-center gap-2">
                                #{order.id.slice(-6).toUpperCase()}
                                {order.isFlagged && (
                                  <Flag className="h-3 w-3 text-destructive" />
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div>
                                <p className="font-medium text-foreground">{order.userName}</p>
                                <p className="text-xs text-muted-foreground">{order.userPhone}</p>
                              </div>
                            </TableCell>
                            <TableCell className="max-w-[150px] truncate">{order.location}</TableCell>
                            <TableCell>
                              {order.quantity}L {order.fuelType.charAt(0).toUpperCase() + order.fuelType.slice(1)}
                            </TableCell>
                            <TableCell>{order.vendorName || "-"}</TableCell>
                            <TableCell>{getStatusBadge(order.status)}</TableCell>
                            <TableCell className="text-muted-foreground text-sm">
                              {order.createdAt.toLocaleDateString()}
                            </TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm">
                                    <MoreVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  {order.isFlagged ? (
                                    <DropdownMenuItem onClick={() => unflagOrder(order.id)}>
                                      <CheckCircle2 className="h-4 w-4 mr-2" />
                                      Remove Flag
                                    </DropdownMenuItem>
                                  ) : (
                                    <DropdownMenuItem onClick={() => handleFlagOrder(order.id)}>
                                      <Flag className="h-4 w-4 mr-2" />
                                      Flag as Suspicious
                                    </DropdownMenuItem>
                                  )}
                                  <DropdownMenuSeparator />
                                  {order.status !== "delivered" && order.status !== "cancelled" && order.status !== "rejected" && (
                                    <DropdownMenuItem 
                                      onClick={() => cancelOrderByAdmin(order.id)}
                                      className="text-destructive"
                                    >
                                      <XCircle className="h-4 w-4 mr-2" />
                                      Cancel Order
                                    </DropdownMenuItem>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Vendors Tab */}
          <TabsContent value="vendors" className="space-y-4">
            {/* Pending Approvals */}
            {pendingVendors.length > 0 && (
              <Card className="border-accent/30">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-accent" />
                    <CardTitle className="text-lg">Pending Approvals</CardTitle>
                  </div>
                  <CardDescription>Review and approve new petrol bunk registrations</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {pendingVendors.map((vendor) => (
                      <div
                        key={vendor.id}
                        className="flex items-center justify-between p-4 border border-border rounded-lg"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-accent/10 rounded-full flex items-center justify-center">
                            <Store className="h-5 w-5 text-accent" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{vendor.name}</p>
                            <p className="text-sm text-muted-foreground">{vendor.address}</p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                              <FileText className="h-3 w-3" />
                              License: {vendor.licenseNumber}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewVendor(vendor)}
                            className="bg-transparent"
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => rejectVendor(vendor.id)}
                            className="bg-transparent text-destructive border-destructive/30 hover:bg-destructive/10"
                          >
                            <X className="h-4 w-4 mr-1" />
                            Reject
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => approveVendor(vendor.id)}
                          >
                            <CheckCircle2 className="h-4 w-4 mr-1" />
                            Approve
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* All Vendors */}
            <Card>
              <CardHeader>
                <CardTitle>All Petrol Bunks</CardTitle>
                <CardDescription>Manage registered vendors</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Vendor</TableHead>
                        <TableHead>License</TableHead>
                        <TableHead>Address</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Orders Today</TableHead>
                        <TableHead className="w-[50px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {petrolBunks.map((vendor) => (
                        <TableRow key={vendor.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                                <Store className="h-4 w-4 text-primary" />
                              </div>
                              <span className="font-medium text-foreground">{vendor.name}</span>
                            </div>
                          </TableCell>
                          <TableCell className="font-mono text-sm">{vendor.licenseNumber}</TableCell>
                          <TableCell className="max-w-[150px] truncate">{vendor.address}</TableCell>
                          <TableCell className="text-sm">{vendor.contactPhone}</TableCell>
                          <TableCell>{getVendorStatusBadge(vendor.status)}</TableCell>
                          <TableCell>
                            {vendor.ordersToday} / {vendor.dailyOrderLimit}
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleViewVendor(vendor)}>
                                  <Eye className="h-4 w-4 mr-2" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                {vendor.status === "blocked" ? (
                                  <DropdownMenuItem onClick={() => unblockVendor(vendor.id)}>
                                    <CheckCircle2 className="h-4 w-4 mr-2" />
                                    Unblock Vendor
                                  </DropdownMenuItem>
                                ) : vendor.status === "approved" && (
                                  <DropdownMenuItem 
                                    onClick={() => blockVendor(vendor.id)}
                                    className="text-destructive"
                                  >
                                    <Ban className="h-4 w-4 mr-2" />
                                    Block Vendor
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Customer Management</CardTitle>
                <CardDescription>Manage registered customers</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Customer</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Joined</TableHead>
                        <TableHead>Total Orders</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-[50px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                                <Users className="h-4 w-4 text-primary" />
                              </div>
                              <span className="font-medium text-foreground">{user.name}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">{user.email}</TableCell>
                          <TableCell className="text-sm">{user.phone}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{user.joinedDate}</TableCell>
                          <TableCell>{user.totalOrders}</TableCell>
                          <TableCell>
                            <Badge variant={user.status === "active" ? "outline" : "destructive"}>
                              {user.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => toggleUserStatus(user.id)}>
                                  {user.status === "active" ? (
                                    <>
                                      <Ban className="h-4 w-4 mr-2" />
                                      Block User
                                    </>
                                  ) : (
                                    <>
                                      <CheckCircle2 className="h-4 w-4 mr-2" />
                                      Unblock User
                                    </>
                                  )}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Flagged Tab */}
          <TabsContent value="flagged" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Flag className="h-5 w-5 text-destructive" />
                  <CardTitle>Flagged Orders</CardTitle>
                </div>
                <CardDescription>Review suspicious or repeated requests</CardDescription>
              </CardHeader>
              <CardContent>
                {flaggedOrders.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle2 className="h-12 w-12 text-primary mx-auto mb-3" />
                    <p className="text-muted-foreground">No flagged orders</p>
                    <p className="text-sm text-muted-foreground">All orders look normal</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {flaggedOrders.map((order) => (
                      <div
                        key={order.id}
                        className="p-4 border border-destructive/30 bg-destructive/5 rounded-lg"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-mono text-sm">#{order.id.slice(-6).toUpperCase()}</span>
                              <Badge variant="destructive">Flagged</Badge>
                            </div>
                            <p className="font-medium text-foreground">{order.userName}</p>
                            <p className="text-sm text-muted-foreground">{order.userPhone}</p>
                          </div>
                          {getStatusBadge(order.status)}
                        </div>
                        
                        <div className="bg-background rounded p-3 mb-3">
                          <p className="text-sm font-medium text-foreground mb-1">Flag Reason:</p>
                          <p className="text-sm text-muted-foreground">{order.flagReason}</p>
                        </div>

                        <div className="grid grid-cols-3 gap-4 text-sm mb-3">
                          <div>
                            <p className="text-muted-foreground">Location</p>
                            <p className="font-medium text-foreground">{order.location}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Fuel</p>
                            <p className="font-medium text-foreground">{order.quantity}L {order.fuelType}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Date</p>
                            <p className="font-medium text-foreground">{order.createdAt.toLocaleDateString()}</p>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => unflagOrder(order.id)}
                            className="bg-transparent"
                          >
                            <CheckCircle2 className="h-4 w-4 mr-1" />
                            Remove Flag
                          </Button>
                          {order.status !== "cancelled" && order.status !== "delivered" && order.status !== "rejected" && (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => cancelOrderByAdmin(order.id)}
                            >
                              <XCircle className="h-4 w-4 mr-1" />
                              Cancel Order
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Activity Logs Tab */}
          <TabsContent value="logs" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Scroll className="h-5 w-5 text-muted-foreground" />
                  <CardTitle>Activity Logs</CardTitle>
                </div>
                <CardDescription>System activity and audit trail</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {activityLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-start gap-4 p-3 bg-muted/50 rounded-lg"
                    >
                      <div className={`p-2 rounded-full ${
                        log.type === "order" ? "bg-primary/10" :
                        log.type === "vendor" ? "bg-accent/10" :
                        log.type === "user" ? "bg-muted" : "bg-muted"
                      }`}>
                        {log.type === "order" && <Package className="h-4 w-4 text-primary" />}
                        {log.type === "vendor" && <Store className="h-4 w-4 text-accent" />}
                        {log.type === "user" && <Users className="h-4 w-4 text-muted-foreground" />}
                        {log.type === "system" && <Settings className="h-4 w-4 text-muted-foreground" />}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-foreground">{log.action}</p>
                        <p className="text-sm text-muted-foreground">{log.details}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {log.timestamp.toLocaleString()} - {log.performedBy}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Disclaimer */}
        <div className="bg-accent/10 border border-accent/30 rounded-lg p-4">
          <div className="flex gap-3">
            <AlertTriangle className="h-5 w-5 text-accent shrink-0" />
            <div className="text-sm">
              <p className="font-medium text-foreground mb-1">Prototype Disclaimer</p>
              <p className="text-muted-foreground">
                This is a functional prototype for academic/validation purposes. All data is stored in memory only.
                No real government integrations, payments, or actual fuel deliveries are involved.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* View Vendor Dialog */}
      <Dialog open={viewVendorDialog} onOpenChange={setViewVendorDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Vendor Details</DialogTitle>
            <DialogDescription>View petrol bunk registration details</DialogDescription>
          </DialogHeader>
          {selectedVendor && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                  <Store className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-foreground">{selectedVendor.name}</h3>
                  {getVendorStatusBadge(selectedVendor.status)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-1">
                  <p className="text-muted-foreground">License Number</p>
                  <p className="font-medium font-mono text-foreground">{selectedVendor.licenseNumber}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground">Registered</p>
                  <p className="font-medium text-foreground">{selectedVendor.registeredAt.toLocaleDateString()}</p>
                </div>
                <div className="space-y-1 col-span-2">
                  <p className="text-muted-foreground">Address</p>
                  <p className="font-medium text-foreground">{selectedVendor.address}</p>
                </div>
                <div className="space-y-1 col-span-2">
                  <p className="text-muted-foreground">Service Area</p>
                  <p className="font-medium text-foreground">{selectedVendor.serviceArea}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground">Phone</p>
                  <p className="font-medium text-foreground">{selectedVendor.contactPhone}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground">Email</p>
                  <p className="font-medium text-foreground">{selectedVendor.contactEmail}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground">Daily Order Limit</p>
                  <p className="font-medium text-foreground">{selectedVendor.dailyOrderLimit}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground">Orders Today</p>
                  <p className="font-medium text-foreground">{selectedVendor.ordersToday}</p>
                </div>
              </div>

              <div className="bg-muted rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium text-sm text-foreground">Verification Note</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  License verification is simulated in this prototype. In production, 
                  this would connect to government databases.
                </p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewVendorDialog(false)} className="bg-transparent">
              Close
            </Button>
            {selectedVendor?.status === "pending" && (
              <Button onClick={() => {
                approveVendor(selectedVendor.id)
                setViewVendorDialog(false)
              }}>
                Approve Vendor
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Flag Order Dialog */}
      <Dialog open={flagDialog} onOpenChange={setFlagDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Flag Order</DialogTitle>
            <DialogDescription>Mark this order as suspicious</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Reason for flagging</Label>
              <Textarea
                placeholder="e.g., Multiple requests from same location, suspicious pattern..."
                value={flagReason}
                onChange={(e) => setFlagReason(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFlagDialog(false)} className="bg-transparent">
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmFlagOrder} disabled={!flagReason.trim()}>
              <Flag className="h-4 w-4 mr-2" />
              Flag Order
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* System Settings Dialog */}
      <Dialog open={settingsDialog} onOpenChange={setSettingsDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>System Settings</DialogTitle>
            <DialogDescription>Configure global platform settings</DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            {/* Fuel Quantity Limits */}
            <div className="space-y-4">
              <h4 className="font-medium text-foreground">Fuel Quantity Limits</h4>
              <div className="space-y-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Minimum Quantity</Label>
                    <span className="text-sm font-medium text-foreground">{tempSettings.minFuelQuantity}L</span>
                  </div>
                  <Slider
                    value={[tempSettings.minFuelQuantity]}
                    onValueChange={(v) => setTempSettings((prev) => ({ ...prev, minFuelQuantity: v[0] }))}
                    min={0.5}
                    max={1.5}
                    step={0.5}
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Maximum Quantity</Label>
                    <span className="text-sm font-medium text-foreground">{tempSettings.maxFuelQuantity}L</span>
                  </div>
                  <Slider
                    value={[tempSettings.maxFuelQuantity]}
                    onValueChange={(v) => setTempSettings((prev) => ({ ...prev, maxFuelQuantity: v[0] }))}
                    min={2}
                    max={5}
                    step={0.5}
                  />
                </div>
              </div>
            </div>

            {/* Vendor Limits */}
            <div className="space-y-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Max Daily Orders per Vendor</Label>
                  <span className="text-sm font-medium text-foreground">{tempSettings.maxDailyOrdersPerVendor}</span>
                </div>
                <Slider
                  value={[tempSettings.maxDailyOrdersPerVendor]}
                  onValueChange={(v) => setTempSettings((prev) => ({ ...prev, maxDailyOrdersPerVendor: v[0] }))}
                  min={5}
                  max={50}
                  step={5}
                />
              </div>
            </div>

            {/* Emergency Disclaimer */}
            <div className="space-y-2">
              <Label>Emergency Disclaimer</Label>
              <Textarea
                value={tempSettings.emergencyDisclaimer}
                onChange={(e) => setTempSettings((prev) => ({ ...prev, emergencyDisclaimer: e.target.value }))}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSettingsDialog(false)} className="bg-transparent">
              Cancel
            </Button>
            <Button onClick={handleSaveSettings}>
              Save Settings
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
