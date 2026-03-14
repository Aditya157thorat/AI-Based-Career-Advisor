import React from "react"
import { cn } from "@/lib/utils"

const alertVariants = {
  default: "bg-background text-foreground",
  destructive: "border-destructive bg-destructive text-destructive-foreground",
  warning: "border-warning bg-warning text-warning-foreground",
  success: "border-success bg-success text-success-foreground",
}

const Alert = React.forwardRef((props, ref) => {
  const { className, variant = "default", ...rest } = props
  
  return (
    <div
      ref={ref}
      role="alert"
      className={cn(alertVariants[variant], className)}
      {...rest}
    />
  )
})

Alert.displayName = "Alert"

const AlertTitle = React.forwardRef((props, ref) => {
  const { className, ...rest } = props
  
  return (
    <h5
      ref={ref}
      className={cn("mb-1 font-medium leading-none tracking-tight", className)}
      {...rest}
    />
  )
})

AlertTitle.displayName = "AlertTitle"

const AlertDescription = React.forwardRef((props, ref) => {
  const { className, ...rest } = props
  
  return (
    <div
      ref={ref}
      className={cn("text-sm [&_p]:mb-2", className)}
      {...rest}
    />
  )
})

AlertDescription.displayName = "AlertDescription"

export { Alert, AlertTitle, AlertDescription }