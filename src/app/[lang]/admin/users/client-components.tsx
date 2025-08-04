
'use client';

import { useState, useEffect, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { useToast } from '@/hooks/use-toast';
import { Loader2, CalendarIcon } from 'lucide-react';
import { saveUser } from './actions';
import type { User } from '@/lib/db/schema';
import type { Locale } from '@/i18n.config';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { getUsers, deleteUser, exportUsers } from './actions';
import { PlusCircle, Pencil, Trash2, CheckCircle, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Suspense } from 'react';
import { AdminToolbar } from '../_components/admin-toolbar';
import { Pagination } from '../_components/pagination';
import { useSearchParams } from 'next/navigation';
import { jsonToCsv, downloadCsv } from '@/lib/csv';

interface UserFormProps {
    user: User | null;
    lang: Locale;
}

function SubmitButton({ isEditing }: { isEditing: boolean }) {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending ? <Loader2 className="animate-spin" /> : (isEditing ? 'Save Changes' : 'Create User')}
        </Button>
    )
}

export function UserForm({ user, lang }: UserFormProps) {
    const [state, formAction] = useActionState(saveUser, null);
    const { toast } = useToast();
    const router = useRouter();
    const [birthDate, setBirthDate] = useState<Date | undefined>(
        user?.birthDate ? new Date(user.birthDate) : undefined
    );

    const handleClose = () => {
        router.push(`/${lang}/admin/users`);
    };

    useEffect(() => {
        if (state?.error) {
            toast({ title: 'Error', description: state.error, variant: 'destructive' });
        } else if (state?.success) {
            toast({ title: 'Success', description: `User ${user?.id ? 'updated' : 'created'} successfully.` });
            handleClose();
        }
    }, [state, toast, user, handleClose]);

    return (
        <Dialog open={true} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{user?.id ? 'Edit User' : 'Create New User'}</DialogTitle>
                    <DialogDescription>Fill in the details for the user account.</DialogDescription>
                </DialogHeader>
                <form action={formAction} className="grid gap-4 py-4">
                    <input type="hidden" name="userId" value={user?.id || ''} />
                    
                    <div>
                        <Label htmlFor="name">Full Name</Label>
                        <Input id="name" name="name" defaultValue={user?.name || ''} required />
                    </div>
                    
                    <div>
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" name="email" type="email" defaultValue={user?.email || ''} required />
                    </div>
                    
                    <div>
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input id="phone" name="phone" type="tel" defaultValue={user?.phone || ''} />
                    </div>

                    <div>
                        <Label htmlFor="birthDate">Date of Birth</Label>
                         <input type="hidden" name="birth_date" value={birthDate ? birthDate.toISOString() : ''} />
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                variant={"outline"}
                                className={cn(
                                    "w-full justify-start text-left font-normal",
                                    !birthDate && "text-muted-foreground"
                                )}
                                >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {birthDate ? format(birthDate, "PPP") : <span>Pick a date</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                mode="single"
                                selected={birthDate}
                                onSelect={setBirthDate}
                                initialFocus
                                />
                            </PopoverContent>
                        </Popover>
                    </div>

                    <div>
                        <Label htmlFor="password">Password</Label>
                        <Input id="password" name="password" type="password" placeholder={user?.id ? 'Leave blank to keep unchanged' : 'Required'} />
                    </div>

                    <div>
                        <Label htmlFor="role">Role</Label>
                        <Select name="role" defaultValue={user?.role || 'user'}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a role" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="user">User</SelectItem>
                                <SelectItem value="scanner">Scanner</SelectItem>
                                <SelectItem value="admin">Admin</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex items-center space-x-2">
                        <Switch id="emailVerified" name="emailVerified" defaultChecked={!!user?.emailVerified} />
                        <Label htmlFor="emailVerified">Email Verified</Label>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="ghost" onClick={handleClose}>Cancel</Button>
                        <SubmitButton isEditing={!!user?.id} />
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}

type UsersPageSearchParams  = {
    showDialog?: string;
    edit?: string;
    q?: string;
    role?: string;
    page?: string;
    limit?: string;
}

function EditModal({ searchParams, lang, users }: { searchParams: UsersPageSearchParams, lang: Locale, users: User[] }) {
    if (searchParams.showDialog !== 'true') {
        return null;
    }

    let userToEdit: User | null = null;
    if (searchParams.edit) {
        // Find the user from the passed users array
        userToEdit = users.find(u => u.id === searchParams.edit) || null;
    }

    return (
        <UserForm
            key={searchParams.edit || 'new'}
            user={userToEdit}
            lang={lang}
        />
    )
}

export function UsersPageClient({ lang }: { lang: Locale }) {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  
  const [result, setResult] = useState<{ users: User[], pageCount: number }>({ users: [], pageCount: 0 });

  useEffect(() => {
    const query = searchParams.get('q') || undefined;
    const role = searchParams.get('role') || undefined;
    const page = Number(searchParams.get('page') || '1');
    const limit = Number(searchParams.get('limit') || '10');
    
    getUsers({ query, role, page, limit }).then(setResult);
  }, [searchParams]);

  const handleExport = async () => {
      try {
          const data = await exportUsers();
          const csv = jsonToCsv(data);
          downloadCsv(csv, `users-export-${new Date().toISOString()}.csv`);
          toast({ title: 'Export Successful', description: 'Your users data has been downloaded.' });
      } catch (error) {
          console.error('Export failed:', error);
          toast({ title: 'Export Failed', description: 'Could not export users data.', variant: 'destructive' });
      }
  };
    
    const roleFilterOptions = [
        { label: 'All Roles', value: 'all' },
        { label: 'Admin', value: 'admin' },
        { label: 'User', value: 'user' },
        { label: 'Scanner', value: 'scanner' },
    ];
    
  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
              <CardTitle>Users</CardTitle>
              <CardDescription>A list of all registered users.</CardDescription>
          </div>
          <Link href={`/${lang}/admin/users?showDialog=true`}>
              <Button>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add New User
              </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <AdminToolbar
            searchPlaceholder="Search by name or email..."
            filterName="role"
            filterOptions={roleFilterOptions}
            onExport={handleExport}
          />
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Username</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Last Login</TableHead>
                <TableHead>Verified</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.phone || 'N/A'}</TableCell>
                  <TableCell>
                    <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>{user.role}</Badge>
                  </TableCell>
                  <TableCell>{user.lastLogin ? new Date(user.lastLogin).toLocaleString(lang) : 'Never'}</TableCell>
                   <TableCell>
                    {user.emailVerified ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                        <XCircle className="h-5 w-5 text-red-500" />
                    )}
                  </TableCell>
                   <TableCell className="space-x-2">
                       <Link href={`/${lang}/admin/users?showDialog=true&edit=${user.id}`}>
                          <Button variant="outline" size="icon">
                              <Pencil className="h-4 w-4" />
                          </Button>
                      </Link>
                      <form action={deleteUser.bind(null, user.id)} className="inline-block">
                          <Button variant="destructive" size="icon" type="submit">
                              <Trash2 className="h-4 w-4" />
                          </Button>
                      </form>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
         <CardFooter>
            <Pagination pageCount={result.pageCount} />
         </CardFooter>
      </Card>
      <Suspense fallback={<div className="fixed inset-0 bg-black/50 flex items-center justify-center"><Loader2 className="animate-spin" /></div>}>
        <EditModal searchParams={Object.fromEntries(searchParams.entries()) as UsersPageSearchParams} lang={lang} users={result.users} />
      </Suspense>
    </>
  );
}
