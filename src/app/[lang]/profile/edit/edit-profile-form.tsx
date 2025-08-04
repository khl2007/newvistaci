
'use client';

import { useEffect, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { User } from '@/lib/db/schema';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { updateUserProfile } from './actions';
import { useSession } from 'next-auth/react';
import { useState } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : 'Save Changes'}
    </Button>
  );
}

const countryCodes = ['+966', '+971', '+965', '+973', '+974', '+968'];

const parsePhoneNumber = (fullPhoneNumber: string | null | undefined): { countryCode: string; localNumber: string } => {
    if (!fullPhoneNumber) {
        return { countryCode: '+966', localNumber: '' };
    }

    for (const code of countryCodes) {
        if (fullPhoneNumber.startsWith(code)) {
            return {
                countryCode: code,
                localNumber: fullPhoneNumber.substring(code.length),
            };
        }
    }
    
    // Default fallback if no code matches
    return { countryCode: '+966', localNumber: fullPhoneNumber };
};


export function EditProfileForm({ user, dictionary }: { user: User, dictionary: any }) {
  const { toast } = useToast();
  const { update } = useSession();
  const [state, formAction] = useActionState(updateUserProfile, null);

  const initialPhone = parsePhoneNumber(user.phone);
  const [countryCode, setCountryCode] = useState(initialPhone.countryCode);
  const [phone, setPhone] = useState(initialPhone.localNumber);

  const [birthDate, setBirthDate] = useState<Date | undefined>(
    user.birthDate ? new Date(user.birthDate) : undefined
  );

  useEffect(() => {
    if (state?.error) {
       toast({ title: 'Error', description: state.error, variant: 'destructive' });
    }
    if (state?.success) {
      toast({ title: 'Profile Updated', description: 'Your information has been saved.' });
      update(); // This re-fetches the session to update the UI
    }
  }, [state, toast, update]);

  return (
    <form action={formAction}>
        <Card>
            <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Update your personal details here.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" value={user.email} disabled />
                 </div>
                 <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" name="name" defaultValue={user.name || ''} />
                 </div>
                 <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="flex gap-2" dir="ltr">
                        <Input id="phone" name="phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="flex-1 h-12" />
                        <Select name="country_code" value={countryCode} onValueChange={setCountryCode}>
                            <SelectTrigger className="w-[100px] h-12">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="+966">🇸🇦 +966</SelectItem>
                                <SelectItem value="+971">🇦🇪 +971</SelectItem>
                                <SelectItem value="+965">🇰🇼 +965</SelectItem>
                                <SelectItem value="+973">🇧🇭 +973</SelectItem>
                                <SelectItem value="+974">🇶🇦 +974</SelectItem>
                                <SelectItem value="+968">🇴🇲 +968</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                 </div>
                 <div className="space-y-2">
                    <Label htmlFor="birthDate">Date of Birth</Label>
                    <input type="hidden" name="birth_date" value={birthDate ? birthDate.toISOString().split('T')[0] : ''} />
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                            variant={"outline"}
                            className={cn(
                                "w-full justify-start text-left font-normal h-12",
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
            </CardContent>
            <CardFooter>
                <SubmitButton />
            </CardFooter>
        </Card>
    </form>
  );
}
