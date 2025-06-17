"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Upload, Building2 } from "lucide-react"
import { useOrganizationSettings } from "@/hooks/use-organization-settings"
import { Loader2 } from "lucide-react"
import { useOrganizationLogo } from '@/hooks/use-organization-logo'
import Image from 'next/image'

export function OrganizationSettings() {
  const { settings, isLoading, error, updateSettings } = useOrganizationSettings()
  const { uploadLogo, isUploading } = useOrganizationLogo()
  const [formData, setFormData] = useState({
    name: '',
    subdomain: '',
    emailSignature: '',
  })

  // Update form data when settings are loaded
  useEffect(() => {
    if (settings) {
      setFormData({
        name: settings.name || '',
        subdomain: settings.subdomain || '',
        emailSignature: settings.emailSignature || '',
      })
    }
  }, [settings])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await updateSettings(formData)
  }

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const logoUrl = await uploadLogo(file)
      if (logoUrl) {
        await updateSettings({ ...formData, logo: logoUrl })
      }
    } catch (error) {
      console.error('Failed to upload logo:', error)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-red-500">
        Error loading settings: {error.message}
      </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Organization Settings</CardTitle>
        <CardDescription>
          Manage your organization's settings and preferences
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="logo">Organization Logo</Label>
              <div className="mt-2 flex items-center gap-4">
                {settings?.logo && (
                  <div className="relative h-20 w-20">
                    <Image
                      src={settings.logo}
                      alt="Organization logo"
                      fill
                      className="rounded-md object-cover"
                    />
                  </div>
                )}
                <div className="flex-1">
                  <Input
                    id="logo"
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    disabled={isUploading}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('logo')?.click()}
                    disabled={isUploading}
                  >
                    {isUploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4 mr-2" />
                    )}
                    {isUploading ? 'Uploading...' : 'Upload Logo'}
                  </Button>
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="name">Organization Name</Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter organization name"
              />
            </div>

            <div>
              <Label htmlFor="subdomain">Subdomain</Label>
              <Input
                id="subdomain"
                name="subdomain"
                value={formData.subdomain}
                onChange={handleInputChange}
                placeholder="Enter subdomain"
              />
            </div>

            <div>
              <Label htmlFor="emailSignature">Email Signature</Label>
              <Textarea
                id="emailSignature"
                name="emailSignature"
                value={formData.emailSignature}
                onChange={handleInputChange}
                placeholder="Enter email signature"
                rows={4}
              />
            </div>
          </div>

          <Button type="submit" className="w-full">
            Save Changes
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
