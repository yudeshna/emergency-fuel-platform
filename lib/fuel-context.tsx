"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

export type OrderStatus = "requested" | "accepted" | "out_for_delivery" | "delivered" | "rejected" | "cancelled"
export type FuelType = "petrol" | "diesel"
export type VendorStatus = "pending" | "approved" | "blocked"

export interface FuelOrder {
  id: string
  userId: string
  userName: string
  userPhone: string
  vendorId?: string
  vendorName?: string
  fuelType: FuelType
  quantity: number
  location: string
  landmark?: string
  status: OrderStatus
  createdAt: Date
  updatedAt: Date
  deliveryOtp?: string
  rejectionReason?: string
  deliveryType?: "self" | "partner"
  estimatedTime?: string
  isFlagged?: boolean
  flagReason?: string
}

export interface PetrolBunk {
  id: string
  name: string
  licenseNumber: string
  address: string
  serviceArea: string
  contactPhone: string
  contactEmail: string
  distance: string
  isAvailable: boolean
  status: VendorStatus
  dailyOrderLimit: number
  ordersToday: number
  registeredAt: Date
}

export interface SystemSettings {
  maxFuelQuantity: number
  minFuelQuantity: number
  maxDailyOrdersPerVendor: number
  emergencyDisclaimer: string
  safetyRules: string[]
}

export interface ActivityLog {
  id: string
  action: string
  details: string
  performedBy: string
  timestamp: Date
  type: "order" | "vendor" | "user" | "system"
}

interface FuelContextType {
  orders: FuelOrder[]
  petrolBunks: PetrolBunk[]
  systemSettings: SystemSettings
  activityLogs: ActivityLog[]
  createOrder: (order: Omit<FuelOrder, "id" | "createdAt" | "updatedAt" | "status">) => FuelOrder
  updateOrderStatus: (orderId: string, status: OrderStatus, vendorId?: string, vendorName?: string) => void
  cancelOrder: (orderId: string) => boolean
  rejectOrder: (orderId: string, reason: string) => void
  confirmDelivery: (orderId: string, otp: string) => boolean
  setDeliveryType: (orderId: string, type: "self" | "partner") => void
  getUserOrders: (userId: string) => FuelOrder[]
  getPendingOrders: () => FuelOrder[]
  getVendorOrders: (vendorId: string) => FuelOrder[]
  flagOrder: (orderId: string, reason: string) => void
  unflagOrder: (orderId: string) => void
  cancelOrderByAdmin: (orderId: string) => void
  approveVendor: (vendorId: string) => void
  rejectVendor: (vendorId: string) => void
  blockVendor: (vendorId: string) => void
  unblockVendor: (vendorId: string) => void
  updateSystemSettings: (settings: Partial<SystemSettings>) => void
  registerVendor: (vendor: Omit<PetrolBunk, "id" | "registeredAt" | "status" | "ordersToday">) => void
  stats: {
    totalUsers: number
    totalVendors: number
    totalOrders: number
    activeOrders: number
    pendingVendors: number
    flaggedOrders: number
  }
}

const FuelContext = createContext<FuelContextType | undefined>(undefined)

const defaultSettings: SystemSettings = {
  maxFuelQuantity: 3,
  minFuelQuantity: 0.5,
  maxDailyOrdersPerVendor: 20,
  emergencyDisclaimer: "This service is for emergency fuel assistance only. Not for bulk or commercial usage.",
  safetyRules: [
    "Emergency-only usage for stranded vehicles",
    "Maximum 3 liters per request",
    "Only authorized petrol bunks",
    "OTP-based delivery confirmation",
    "No bulk or commercial usage",
  ],
}

const mockPetrolBunks: PetrolBunk[] = [
  {
    id: "pb-1",
    name: "Highway Fuel Station",
    licenseNumber: "PB/2024/HRY/001245",
    address: "NH-48, Km 45, Near Toll Plaza",
    serviceArea: "Gurgaon Highway Region",
    contactPhone: "+91 98765 00001",
    contactEmail: "highway@fuelstation.com",
    distance: "2.3 km",
    isAvailable: true,
    status: "approved",
    dailyOrderLimit: 20,
    ordersToday: 5,
    registeredAt: new Date("2024-12-01"),
  },
  {
    id: "pb-2",
    name: "Green Energy Pumps",
    licenseNumber: "PB/2024/HRY/001892",
    address: "State Highway 12, Milestone 67",
    serviceArea: "Southern Corridor",
    contactPhone: "+91 98765 00002",
    contactEmail: "green@energypumps.com",
    distance: "3.8 km",
    isAvailable: true,
    status: "approved",
    dailyOrderLimit: 15,
    ordersToday: 3,
    registeredAt: new Date("2024-11-20"),
  },
  {
    id: "pb-3",
    name: "Quick Fill Station",
    licenseNumber: "PB/2024/DL/002341",
    address: "Ring Road, Sector 15",
    serviceArea: "Delhi NCR",
    contactPhone: "+91 98765 00003",
    contactEmail: "quick@fillstation.com",
    distance: "5.1 km",
    isAvailable: false,
    status: "pending",
    dailyOrderLimit: 20,
    ordersToday: 0,
    registeredAt: new Date("2025-01-20"),
  },
  {
    id: "pb-4",
    name: "National Fuels",
    licenseNumber: "PB/2024/UP/003456",
    address: "GT Road, Near Flyover",
    serviceArea: "Noida Region",
    contactPhone: "+91 98765 00004",
    contactEmail: "national@fuels.com",
    distance: "7.2 km",
    isAvailable: true,
    status: "pending",
    dailyOrderLimit: 25,
    ordersToday: 0,
    registeredAt: new Date("2025-01-25"),
  },
]

const initialLogs: ActivityLog[] = [
  { id: "log-1", action: "Vendor Approved", details: "Highway Fuel Station approved by admin", performedBy: "Admin", timestamp: new Date(Date.now() - 86400000 * 5), type: "vendor" },
  { id: "log-2", action: "Order Completed", details: "Order #ORD-001 delivered successfully", performedBy: "System", timestamp: new Date(Date.now() - 86400000), type: "order" },
  { id: "log-3", action: "Settings Updated", details: "Max fuel quantity changed to 3L", performedBy: "Admin", timestamp: new Date(Date.now() - 3600000), type: "system" },
]

export function FuelProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<FuelOrder[]>([
    {
      id: "ord-001",
      userId: "demo-user",
      userName: "Demo Customer",
      userPhone: "+91 98765 43210",
      fuelType: "petrol",
      quantity: 2,
      location: "NH-48, Near Milestone 52, Gurgaon",
      landmark: "Near Highway Dhaba",
      status: "delivered",
      createdAt: new Date(Date.now() - 86400000),
      updatedAt: new Date(Date.now() - 82800000),
      vendorId: "pb-1",
      vendorName: "Highway Fuel Station",
      deliveryType: "self",
      estimatedTime: "25 mins",
    },
    {
      id: "ord-002",
      userId: "demo-user-2",
      userName: "Another Customer",
      userPhone: "+91 87654 32109",
      fuelType: "diesel",
      quantity: 3,
      location: "State Highway 12, Km 23",
      landmark: "Opposite Bus Stop",
      status: "requested",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "ord-003",
      userId: "demo-user-3",
      userName: "Suspicious User",
      userPhone: "+91 76543 21098",
      fuelType: "petrol",
      quantity: 3,
      location: "Random Location 5",
      status: "requested",
      createdAt: new Date(Date.now() - 1800000),
      updatedAt: new Date(Date.now() - 1800000),
      isFlagged: true,
      flagReason: "Multiple requests from same location",
    },
  ])

  const [petrolBunks, setPetrolBunks] = useState<PetrolBunk[]>(mockPetrolBunks)
  const [systemSettings, setSystemSettings] = useState<SystemSettings>(defaultSettings)
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(initialLogs)

  const addLog = (action: string, details: string, type: ActivityLog["type"]) => {
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      action,
      details,
      performedBy: "System",
      timestamp: new Date(),
      type,
    }
    setActivityLogs((prev) => [newLog, ...prev])
  }

  const createOrder = (orderData: Omit<FuelOrder, "id" | "createdAt" | "updatedAt" | "status">): FuelOrder => {
    const otp = Math.floor(1000 + Math.random() * 9000).toString()
    const newOrder: FuelOrder = {
      ...orderData,
      id: `ord-${Date.now()}`,
      status: "requested",
      createdAt: new Date(),
      updatedAt: new Date(),
      deliveryOtp: otp,
      estimatedTime: "15-30 mins",
    }
    setOrders((prev) => [newOrder, ...prev])
    addLog("Order Created", `New order #${newOrder.id.slice(-6).toUpperCase()} by ${orderData.userName}`, "order")
    return newOrder
  }

  const updateOrderStatus = (orderId: string, status: OrderStatus, vendorId?: string, vendorName?: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? { ...order, status, updatedAt: new Date(), vendorId: vendorId || order.vendorId, vendorName: vendorName || order.vendorName }
          : order
      )
    )
    addLog("Order Updated", `Order #${orderId.slice(-6).toUpperCase()} status changed to ${status}`, "order")
  }

  const cancelOrder = (orderId: string): boolean => {
    const order = orders.find((o) => o.id === orderId)
    if (order && order.status === "requested") {
      updateOrderStatus(orderId, "cancelled")
      return true
    }
    return false
  }

  const rejectOrder = (orderId: string, reason: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? { ...order, status: "rejected", updatedAt: new Date(), rejectionReason: reason }
          : order
      )
    )
    addLog("Order Rejected", `Order #${orderId.slice(-6).toUpperCase()} rejected: ${reason}`, "order")
  }

  const confirmDelivery = (orderId: string, otp: string): boolean => {
    const order = orders.find((o) => o.id === orderId)
    if (order && order.deliveryOtp === otp) {
      updateOrderStatus(orderId, "delivered")
      return true
    }
    return false
  }

  const setDeliveryType = (orderId: string, type: "self" | "partner") => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, deliveryType: type } : order
      )
    )
  }

  const getUserOrders = (userId: string) => orders.filter((order) => order.userId === userId)

  const getPendingOrders = () => orders.filter((order) => order.status === "requested")

  const getVendorOrders = (vendorId: string) => orders.filter((order) => order.vendorId === vendorId)

  const flagOrder = (orderId: string, reason: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, isFlagged: true, flagReason: reason } : order
      )
    )
    addLog("Order Flagged", `Order #${orderId.slice(-6).toUpperCase()} flagged: ${reason}`, "order")
  }

  const unflagOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, isFlagged: false, flagReason: undefined } : order
      )
    )
    addLog("Order Unflagged", `Order #${orderId.slice(-6).toUpperCase()} unflagged`, "order")
  }

  const cancelOrderByAdmin = (orderId: string) => {
    updateOrderStatus(orderId, "cancelled")
    addLog("Order Cancelled by Admin", `Order #${orderId.slice(-6).toUpperCase()} cancelled by admin`, "order")
  }

  const approveVendor = (vendorId: string) => {
    setPetrolBunks((prev) =>
      prev.map((bunk) =>
        bunk.id === vendorId ? { ...bunk, status: "approved" } : bunk
      )
    )
    const vendor = petrolBunks.find((b) => b.id === vendorId)
    addLog("Vendor Approved", `${vendor?.name} approved by admin`, "vendor")
  }

  const rejectVendor = (vendorId: string) => {
    setPetrolBunks((prev) => prev.filter((bunk) => bunk.id !== vendorId))
    addLog("Vendor Rejected", `Vendor ${vendorId} registration rejected`, "vendor")
  }

  const blockVendor = (vendorId: string) => {
    setPetrolBunks((prev) =>
      prev.map((bunk) =>
        bunk.id === vendorId ? { ...bunk, status: "blocked", isAvailable: false } : bunk
      )
    )
    const vendor = petrolBunks.find((b) => b.id === vendorId)
    addLog("Vendor Blocked", `${vendor?.name} blocked by admin`, "vendor")
  }

  const unblockVendor = (vendorId: string) => {
    setPetrolBunks((prev) =>
      prev.map((bunk) =>
        bunk.id === vendorId ? { ...bunk, status: "approved" } : bunk
      )
    )
    const vendor = petrolBunks.find((b) => b.id === vendorId)
    addLog("Vendor Unblocked", `${vendor?.name} unblocked by admin`, "vendor")
  }

  const updateSystemSettings = (settings: Partial<SystemSettings>) => {
    setSystemSettings((prev) => ({ ...prev, ...settings }))
    addLog("Settings Updated", `System settings updated`, "system")
  }

  const registerVendor = (vendor: Omit<PetrolBunk, "id" | "registeredAt" | "status" | "ordersToday">) => {
    const newVendor: PetrolBunk = {
      ...vendor,
      id: `pb-${Date.now()}`,
      status: "pending",
      ordersToday: 0,
      registeredAt: new Date(),
    }
    setPetrolBunks((prev) => [...prev, newVendor])
    addLog("Vendor Registered", `New vendor ${vendor.name} registration submitted`, "vendor")
  }

  const stats = {
    totalUsers: 156,
    totalVendors: petrolBunks.filter((b) => b.status === "approved").length,
    totalOrders: orders.length + 243,
    activeOrders: orders.filter((o) => o.status !== "delivered" && o.status !== "rejected" && o.status !== "cancelled").length,
    pendingVendors: petrolBunks.filter((b) => b.status === "pending").length,
    flaggedOrders: orders.filter((o) => o.isFlagged).length,
  }

  return (
    <FuelContext.Provider
      value={{
        orders,
        petrolBunks,
        systemSettings,
        activityLogs,
        createOrder,
        updateOrderStatus,
        cancelOrder,
        rejectOrder,
        confirmDelivery,
        setDeliveryType,
        getUserOrders,
        getPendingOrders,
        getVendorOrders,
        flagOrder,
        unflagOrder,
        cancelOrderByAdmin,
        approveVendor,
        rejectVendor,
        blockVendor,
        unblockVendor,
        updateSystemSettings,
        registerVendor,
        stats,
      }}
    >
      {children}
    </FuelContext.Provider>
  )
}

export function useFuel() {
  const context = useContext(FuelContext)
  if (context === undefined) {
    throw new Error("useFuel must be used within a FuelProvider")
  }
  return context
}
