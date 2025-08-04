
'use client';

import type { User } from 'next-auth';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';
import { AlertTriangle, User as UserIcon, CalendarIcon } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import type { Locale } from '@/i18n.config';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

interface CheckoutFormProps {
  user: User | null;
  dictionary: any;
  movieRating: string;
  isAgeRestricted: boolean;
}

const getAge = (birthDate: Date | string | null | undefined): number | null => {
    if (!birthDate) return null;
    const birthDateObj = typeof birthDate === 'string' ? new Date(birthDate) : birthDate;
    if (isNaN(birthDateObj.getTime())) return null;
    
    const today = new Date();
    const age = today.getFullYear() - birthDateObj.getFullYear();
    const m = today.getMonth() - birthDateObj.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDateObj.getDate())) {
        return age - 1;
    }
    return age;
}

const phoneRegexes = {
    '+966': /^5\d{8}$/, // Saudi Arabia
    '+971': /^\d{9}$/, // UAE
    '+965': /^\d{8}$/, // Kuwait
    '+973': /^\d{8}$/, // Bahrain
    '+974': /^\d{8}$/, // Qatar
    '+968': /^\d{8}$/, // Oman
};

const formSchema = z.object({
    name: z.string().min(10, { message: "Full name must be at least 10 characters." }),
    email: z.string().email({ message: "Please enter a valid email address." }),
    address: z.string().min(1, { message: "Address is required." }),
    country_code: z.enum(['+966', '+971', '+965', '+973', '+974', '+968']),
    phone: z.string().min(1, { message: "Phone number is required." }),
    birth_date: z.date({ required_error: "Date of birth is required." }),
    'age-confirmation': z.boolean().optional(),
}).refine(data => {
    const regex = phoneRegexes[data.country_code];
    return regex.test(data.phone);
}, {
    message: "Phone number is not valid for the selected country.",
    path: ["phone"],
});


export function CheckoutForm({ user, dictionary, movieRating, isAgeRestricted }: CheckoutFormProps) {
  const params = useParams();
  const lang = params.lang as Locale;
  const router = useRouter();
  const [isAgeAlertOpen, setIsAgeAlertOpen] = useState(false);
  
   const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      address: '',
      country_code: '+966',
      phone: '',
      birth_date: undefined,
    },
  });


  useEffect(() => {
    if (user && isAgeRestricted) {
        const age = getAge((user as any).birthDate); // Need to access custom property
        const requiredAge = parseInt(movieRating.replace(/\D/g, ''));
        if (age !== null && age < requiredAge) {
            setIsAgeAlertOpen(true);
        }
    }
  }, [user, isAgeRestricted, movieRating]);
  

  return (
    <>
    <Card className="bg-card">
        <CardHeader>
            <CardTitle>{dictionary.customerInfo.title}</CardTitle>
            <CardDescription>
                {user ? dictionary.customerInfo.loggedInDescription : dictionary.customerInfo.guestDescription}
            </CardDescription>
        </CardHeader>
        <CardContent>
              {user ? (
                <div className="flex items-center gap-3 rounded-md border border-border bg-background/50 p-4">
                    <UserIcon className="h-6 w-6 text-muted-foreground" />
                    <div>
                        <p className="font-semibold">{user.name}</p>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                    </div>
                </div>
              ) : (
                <Form {...form}>
                    <div className="space-y-4">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{dictionary.customerInfo.nameLabel}</FormLabel>
                                    <FormControl>
                                        <Input placeholder={dictionary.customerInfo.nameLabel} {...field} className="h-12" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{dictionary.customerInfo.emailLabel}</FormLabel>
                                    <FormControl>
                                        <Input placeholder={dictionary.customerInfo.emailLabel} {...field} className="h-12" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="address"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{dictionary.customerInfo.addressLabel}</FormLabel>
                                    <FormControl>
                                        <Input placeholder={dictionary.customerInfo.addressLabel} {...field} className="h-12"/>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <div className="space-y-2">
                             <Label>{dictionary.customerInfo.phoneLabel}</Label>
                             <div className="flex gap-2" dir="ltr">
                                 <FormField
                                     control={form.control}
                                     name="phone"
                                     render={({ field }) => (
                                        <FormItem className="flex-1">
                                            <FormControl>
                                                <Input {...field} className="flex-1 h-12" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                     )}
                                 />
                                <FormField
                                    control={form.control}
                                    name="country_code"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl>
                                                 <Select onValueChange={field.onChange} defaultValue={field.value}>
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
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />
                             </div>
                         </div>
                         <FormField
                            control={form.control}
                            name="birth_date"
                            render={({ field }) => (
                                <FormItem className="flex flex-col">
                                <FormLabel>{dictionary.customerInfo.birthDateLabel}</FormLabel>
                                <Popover>
                                    <PopoverTrigger asChild>
                                    <FormControl>
                                        <Button
                                        variant={"outline"}
                                        className={cn(
                                            "w-full justify-start text-left font-normal h-12",
                                            !field.value && "text-muted-foreground"
                                        )}
                                        >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {field.value ? (
                                            format(field.value, "PPP")
                                        ) : (
                                            <span>{dictionary.customerInfo.birthDateLabel}</span>
                                        )}
                                        </Button>
                                    </FormControl>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                    <Calendar
                                        mode="single"
                                        selected={field.value}
                                        onSelect={field.onChange}
                                        disabled={(date) =>
                                        date > new Date() || date < new Date("1900-01-01")
                                        }
                                        initialFocus
                                    />
                                    </PopoverContent>
                                </Popover>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Separator className="my-6" />
                        <div className="text-center">
                            <p className="font-bold">{dictionary.customerInfo.accountTitle}</p>
                             <div className="flex gap-4 mt-4">
                                <Link href={`/${lang}/login`} className="w-full">
                                    <Button variant="outline" className="w-full">{dictionary.customerInfo.loginButton}</Button>
                                </Link>
                                 <Link href={`/${lang}/signup`} className="w-full">
                                    <Button className="w-full">{dictionary.customerInfo.signupButton}</Button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </Form>
              )}

              {isAgeRestricted && (
                <div className="items-top flex space-x-2 mt-6" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
                  <Checkbox id="age-confirmation" name="age-confirmation" required />
                  <div className="grid gap-1.5 leading-none">
                    <label
                      htmlFor="age-confirmation"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {dictionary.customerInfo.ageConfirmation.replace('{rating}', movieRating)}
                    </label>
                  </div>
                </div>
              )}
        </CardContent>
    </Card>

    <AlertDialog open={isAgeAlertOpen} onOpenChange={setIsAgeAlertOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2"><AlertTriangle className="text-destructive"/> {dictionary.ageRestriction.title}</AlertDialogTitle>
            <AlertDialogDescription>
                {dictionary.ageRestriction.description.replace('{rating}', movieRating)}
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
            <AlertDialogCancel onClick={() => router.back()}>{dictionary.ageRestriction.cancel}</AlertDialogCancel>
            <AlertDialogAction>{dictionary.ageRestriction.continue}</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </>
  );
}
