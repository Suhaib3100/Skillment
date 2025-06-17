import { useState, useEffect } from 'react'
import { useToast } from '@/components/ui/use-toast'

export interface OrganizationSettings {
  name: string
  subdomain: string
  emailSignature: string
  logo?: string
}

export function useOrganizationSettings() {
  const [settings, setSettings] = useState<OrganizationSettings | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const { toast } = useToast()

  const fetchSettings = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/organizations/settings`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      })

      if (!response.ok) {
        throw new Error('Failed to fetch organization settings')
      }

      const data = await response.json()
      if (data.success) {
        setSettings(data.data)
      } else {
        throw new Error(data.error || 'Failed to fetch organization settings')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch organization settings'
      setError(new Error(errorMessage))
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const updateSettings = async (newSettings: Partial<OrganizationSettings>) => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/organizations/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(newSettings),
      })

      if (!response.ok) {
        throw new Error('Failed to update organization settings')
      }

      const data = await response.json()
      if (data.success) {
        setSettings(prev => prev ? { ...prev, ...newSettings } : null)
        toast({
          title: 'Success',
          description: 'Settings updated successfully',
        })
      } else {
        throw new Error(data.error || 'Failed to update organization settings')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update organization settings'
      setError(new Error(errorMessage))
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Fetch settings on mount
  useEffect(() => {
    fetchSettings()
  }, [])

  return {
    settings,
    isLoading,
    error,
    updateSettings,
    refreshSettings: fetchSettings,
  }
} 