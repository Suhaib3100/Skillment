'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle,
  DialogTrigger 
} from '@/components/ui/dialog';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { 
  Users, 
  UserPlus, 
  Mail, 
  Calendar, 
  Shield, 
  MoreVertical,
  Search,
  Filter
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { teamApi } from '@/lib/api';

interface TeamMember {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  fullName: string;
  role: string;
  status: string;
  permissions: {
    manageAssessments?: boolean;
    viewCandidates?: boolean;
    manageCandidates?: boolean;
    viewReports?: boolean;
    manageTeam?: boolean;
  };
  invitedByName: string;
  invitedAt: string;
  acceptedAt?: string;
}

interface InviteFormData {
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  permissions: {
    manageAssessments: boolean;
    viewCandidates: boolean;
    manageCandidates: boolean;
    viewReports: boolean;
    manageTeam: boolean;
  };
}

export default function TeamPage() {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  const [inviteFormData, setInviteFormData] = useState<InviteFormData>({
    email: '',
    firstName: '',
    lastName: '',
    role: 'member',
    permissions: {
      manageAssessments: false,
      viewCandidates: true,
      manageCandidates: false,
      viewReports: false,
      manageTeam: false,
    },
  });
  const [inviting, setInviting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchTeamMembers();
  }, []);

  const fetchTeamMembers = async () => {
    try {
      setLoading(true);
      const response = await teamApi.getAll();
      if (response.success) {
        setTeamMembers(response.data.teamMembers);
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to fetch team members',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async () => {
    if (!inviteFormData.email) {
      toast({
        title: 'Error',
        description: 'Email is required',
        variant: 'destructive',
      });
      return;
    }

    try {
      setInviting(true);
      const response = await teamApi.invite(inviteFormData);
      if (response.success) {
        toast({
          title: 'Success',
          description: 'Team member invitation sent successfully',
        });
        setIsInviteDialogOpen(false);
        setInviteFormData({
          email: '',
          firstName: '',
          lastName: '',
          role: 'member',
          permissions: {
            manageAssessments: false,
            viewCandidates: true,
            manageCandidates: false,
            viewReports: false,
            manageTeam: false,
          },
        });
        fetchTeamMembers();
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to invite team member',
        variant: 'destructive',
      });
    } finally {
      setInviting(false);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!confirm('Are you sure you want to remove this team member?')) {
      return;
    }

    try {
      const response = await teamApi.remove(memberId);
      if (response.success) {
        toast({
          title: 'Success',
          description: 'Team member removed successfully',
        });
        fetchTeamMembers();
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to remove team member',
        variant: 'destructive',
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-green-100 text-green-800">Active</Badge>;
      case 'pending':
        return <Badge variant="secondary">Pending</Badge>;
      case 'inactive':
        return <Badge variant="destructive">Inactive</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <Badge variant="default" className="bg-purple-100 text-purple-800">Admin</Badge>;
      case 'member':
        return <Badge variant="secondary">Member</Badge>;
      case 'viewer':
        return <Badge variant="outline">Viewer</Badge>;
      default:
        return <Badge variant="outline">{role}</Badge>;
    }
  };

  const filteredMembers = teamMembers.filter(member => {
    const matchesSearch = member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         member.fullName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || statusFilter === 'all' || member.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent transition-all duration-300 hover:scale-105">
            Team Management
          </h1>
          <p className="text-muted-foreground flex items-center gap-2">
            <Users className="h-4 w-4 transition-transform duration-300 hover:rotate-12" />
            Manage your team members and their permissions
          </p>
        </div>
        <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-2xl primary-gradient transition-all duration-300 hover:scale-105 hover:shadow-lg">
              <UserPlus className="mr-2 h-4 w-4 transition-transform duration-300 hover:rotate-90" />
              Invite Team Member
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Invite Team Member</DialogTitle>
              <DialogDescription>
                Send an invitation to join your team. They will receive an email with instructions.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={inviteFormData.firstName}
                    onChange={(e) => setInviteFormData(prev => ({ ...prev, firstName: e.target.value }))}
                    placeholder="John"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={inviteFormData.lastName}
                    onChange={(e) => setInviteFormData(prev => ({ ...prev, lastName: e.target.value }))}
                    placeholder="Doe"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={inviteFormData.email}
                  onChange={(e) => setInviteFormData(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="john@example.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Select
                  value={inviteFormData.role}
                  onValueChange={(value) => setInviteFormData(prev => ({ ...prev, role: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="member">Member</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="viewer">Viewer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Separator />
              <div className="space-y-3">
                <Label>Permissions</Label>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="manageAssessments"
                      checked={inviteFormData.permissions.manageAssessments}
                      onCheckedChange={(checked) => 
                        setInviteFormData(prev => ({
                          ...prev,
                          permissions: { ...prev.permissions, manageAssessments: checked as boolean }
                        }))
                      }
                    />
                    <Label htmlFor="manageAssessments">Manage Assessments</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="viewCandidates"
                      checked={inviteFormData.permissions.viewCandidates}
                      onCheckedChange={(checked) => 
                        setInviteFormData(prev => ({
                          ...prev,
                          permissions: { ...prev.permissions, viewCandidates: checked as boolean }
                        }))
                      }
                    />
                    <Label htmlFor="viewCandidates">View Candidates</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="manageCandidates"
                      checked={inviteFormData.permissions.manageCandidates}
                      onCheckedChange={(checked) => 
                        setInviteFormData(prev => ({
                          ...prev,
                          permissions: { ...prev.permissions, manageCandidates: checked as boolean }
                        }))
                      }
                    />
                    <Label htmlFor="manageCandidates">Manage Candidates</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="viewReports"
                      checked={inviteFormData.permissions.viewReports}
                      onCheckedChange={(checked) => 
                        setInviteFormData(prev => ({
                          ...prev,
                          permissions: { ...prev.permissions, viewReports: checked as boolean }
                        }))
                      }
                    />
                    <Label htmlFor="viewReports">View Reports</Label>
                  </div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsInviteDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleInvite} disabled={inviting}>
                {inviting ? 'Inviting...' : 'Send Invitation'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card className="card-gradient rounded-3xl border-border/40 transition-all duration-300 hover:scale-[1.02] hover:bg-gradient-to-br hover:from-background hover:to-accent/20 group">
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
              <Input
                placeholder="Search team members..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 rounded-2xl transition-all duration-300 hover:border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px] rounded-2xl transition-all duration-300 hover:border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/20">
                <Filter className="mr-2 h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-border/40 bg-card/80 backdrop-blur-xl">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Team Members List */}
      <Card className="card-gradient rounded-3xl border-border/40 transition-all duration-300 hover:scale-[1.02] hover:bg-gradient-to-br hover:from-background hover:to-accent/20 group">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 transition-colors duration-300 group-hover:text-primary">
            <Users className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />
            Team Members ({filteredMembers.length})
          </CardTitle>
          <CardDescription className="transition-colors duration-300 group-hover:text-foreground">
            Manage your team members and their access permissions
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center space-y-4">
                <div className="relative">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary/20 border-t-primary mx-auto"></div>
                  <div className="absolute inset-0 animate-ping rounded-full h-12 w-12 border-2 border-primary/30"></div>
                </div>
                <div className="space-y-2">
                  <p className="text-muted-foreground font-medium">Loading team members...</p>
                  <div className="flex justify-center space-x-1">
                    <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            </div>
          ) : filteredMembers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="relative mb-6">
                <Users className="h-16 w-16 text-muted-foreground/50" />
                <div className="absolute inset-0 animate-ping rounded-full h-16 w-16 bg-primary/20"></div>
              </div>
              <h3 className="text-lg font-semibold mb-2 transition-colors duration-300 group-hover:text-primary">No team members found</h3>
              <p className="text-muted-foreground mb-6 text-lg">
                {searchTerm || (statusFilter && statusFilter !== 'all')
                  ? 'Try adjusting your search or filter criteria'
                  : 'Get started by inviting your first team member'
                }
              </p>
              {!searchTerm && (!statusFilter || statusFilter === 'all') && (
                <Button onClick={() => setIsInviteDialogOpen(true)} className="rounded-2xl primary-gradient transition-all duration-300 hover:scale-105 hover:shadow-lg">
                  <UserPlus className="mr-2 h-4 w-4 transition-transform duration-300 hover:rotate-90" />
                  Invite Team Member
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredMembers.map((member, index) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-4 border rounded-2xl hover:bg-accent/30 transition-all duration-300 hover:scale-[1.01] group"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex items-center space-x-4">
                    <Avatar className="transition-transform duration-300 group-hover:scale-110">
                      <AvatarImage src="" />
                      <AvatarFallback className="bg-gradient-to-br from-primary to-orange-600 text-primary-foreground">
                        {member.firstName?.[0]}{member.lastName?.[0] || member.email[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="font-medium transition-colors duration-300 group-hover:text-primary">{member.fullName}</h4>
                        <div className="transition-transform duration-300 group-hover:scale-105">
                          {getRoleBadge(member.role)}
                        </div>
                        <div className="transition-transform duration-300 group-hover:scale-105">
                          {getStatusBadge(member.status)}
                        </div>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <span className="flex items-center transition-colors duration-300 group-hover:text-foreground">
                          <Mail className="mr-1 h-3 w-3 transition-transform duration-300 group-hover:scale-110" />
                          {member.email}
                        </span>
                        <span className="flex items-center transition-colors duration-300 group-hover:text-foreground">
                          <Calendar className="mr-1 h-3 w-3 transition-transform duration-300 group-hover:scale-110" />
                          Invited {new Date(member.invitedAt).toLocaleDateString()}
                        </span>
                        <span className="transition-colors duration-300 group-hover:text-foreground">by {member.invitedByName}</span>
                      </div>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="transition-all duration-300 hover:scale-110 hover:bg-accent/80">
                        <MoreVertical className="h-4 w-4 transition-transform duration-300 hover:rotate-90" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="rounded-2xl border-border/40 bg-card/80 backdrop-blur-xl">
                      <DropdownMenuLabel className="transition-colors duration-300 hover:text-primary">Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleRemoveMember(member.id)} className="rounded-xl transition-all duration-300 hover:scale-105">
                        Remove Member
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
} 