export type PricingResult = {
  productId: number
  productName: string
  basePrice: number
  dynamicPrice: number
}

export type PricingRule = {
  id?: number
  ruleName: string
  type: string
  weight: number
  priority?: number
  conditionField?: string
  conditionOperator?: string
  conditionValue?: number
  actionType?: string
  actionValue?: number
  strategyProfile?: string
  isActive?: boolean
}

export type SimulationRequest = {
  basePrice: number
  stock: number
  demandScore: number
  competitorPrice?: number
  hoursToEvent?: number
  strategyProfile?: string
  priceFloor?: number
  priceCeiling?: number
}

export type SimulationResponse = {
  basePrice: number
  finalPrice: number
  logs: string[]
}


