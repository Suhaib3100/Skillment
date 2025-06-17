import { useState, useEffect } from "react"
import { useToast } from "@/components/ui/use-toast"

export interface UserProfile {
  name: string
  email: string
}

export function useUserProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const { toast } = useToast()

  const fetchProfile = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await fetch('/api/users/profile', {
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error("Failed to fetch user profile")
      }

      const data = await response.json()
      if (data.success) {
        setProfile(data.data)
      } else {
        throw new Error(data.error || "Failed to fetch user profile")
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to fetch user profile"
      setError(new Error(errorMessage))
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const updateProfile = async (newProfile: Partial<UserProfile>) => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await fetch('/api/users/profile', {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(newProfile),
      })

      if (!response.ok) {
        throw new Error("Failed to update user profile")
      }

      const data = await response.json()
      if (data.success) {
        setProfile(prev => prev ? { ...prev, ...newProfile } : null)
        toast({
          title: "Success",
          description: "Profile updated successfully",
        })
      } else {
        throw new Error(data.error || "Failed to update user profile")
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to update user profile"
      setError(new Error(errorMessage))
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const updatePassword = async (currentPassword: string, newPassword: string) => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await fetch('/api/users/password', {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ currentPassword, newPassword }),
      })

      if (!response.ok) {
        throw new Error("Failed to update password")
      }

      const data = await response.json()
      if (data.success) {
        toast({
          title: "Success",
          description: "Password updated successfully",
        })
      } else {
        throw new Error(data.error || "Failed to update password")
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to update password"
      setError(new Error(errorMessage))
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Fetch profile on mount
  useEffect(() => {
    fetchProfile()
  }, [])

  return {
    profile,
    isLoading,
    error,
    updateProfile,
    updatePassword,
    refreshProfile: fetchProfile,
  }
} 