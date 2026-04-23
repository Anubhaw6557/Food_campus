# Campus Food Delivery — System Overview

## 1. Core Data Models
```mermaid
classDiagram
    direction LR
    CustomUser "1" --> "0..*" Shop : owns (Vendor)
    CustomUser "1" --> "0..*" Order : places (Student)
    CustomUser "1" --o "0..1" DeliveryAgent : profile (Agent)
    
    FoodCourt "1" --> "0..*" Shop : contains
    Shop "1" --> "0..*" MenuItem : menu
    
    Order "1" *-- "1..*" OrderItem : items
    Order "1" --o "0..1" AgentAssignment : delivery assignment
    DeliveryAgent "1" --> "0..*" AgentAssignment : handles
```

## 2. Minimal Activity Flow
```mermaid
flowchart LR
    Student[1. Student places order] --> Vendor[2. Vendor prepares food]
    Vendor --> Ready[3. Vendor marks READY]
    Ready --> Agent[4. Agent accepts & picks up]
    Agent --> Deliver[5. Agent delivers via OTP]
```

## 3. Clear Order Lifecycle
```mermaid
stateDiagram-v2
    direction LR
    [*] --> PLACED
    PLACED --> ACCEPTED : Vendor Accepts
    ACCEPTED --> PREPARING
    PREPARING --> READY : Vendor Ready
    READY --> PICKED : Agent Pickup
    PICKED --> OUT_FOR_DELIVERY 
    OUT_FOR_DELIVERY --> DELIVERED : OTP Matched
    DELIVERED --> [*]
```
