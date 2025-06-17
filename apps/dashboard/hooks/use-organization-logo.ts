import { useState } from 'react'
import { useToast } from '@/components/ui/use-toast'

export function useOrganizationLogo() {
  const [isUploading, setIsUploading] = useState(false)
  const { toast } = useToast()

  const uploadLogo = async (file: File) => {
    try {
      setIsUploading(true)

      // Validate file size (2MB limit)
      if (file.size > 2 * 1024 * 1024) {
        throw new Error('File size must be less than 2MB')
      }

      // Validate file type
      if (!file.type.startsWith('image/')) {
        throw new Error('Only image files are allowed')
      }

      const formData = new FormData()
      formData.append('logo', file)

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/organizations/logo`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
          // Remove Content-Type header to let the browser set it automatically with the correct boundary
        },
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => null)
        throw new Error(errorData?.error || 'Failed to upload logo')
      }

      const data = await response.json()
      if (data.success) {
        toast({
          title: 'Success',
          description: 'Logo uploaded successfully',
        })
        // Ensure the logo URL is absolute
        const logoUrl = data.data.logoUrl.startsWith('http') 
          ? data.data.logoUrl 
          : `${process.env.NEXT_PUBLIC_API_URL}${data.data.logoUrl}`
        return logoUrl
      } else {
        throw new Error(data.error || 'Failed to upload logo')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to upload logo'
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      })
      throw err
    } finally {
      setIsUploading(false)
    }
  }

  return {
    uploadLogo,
    isUploading,
  }
} 