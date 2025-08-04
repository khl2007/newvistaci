
'use client';

import { useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { signup } from './actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useParams, useRouter } from 'next/navigation';
import type { Locale } from '@/i18n.config';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Loader2 } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { getEnabledSocialLogins } from '../login/social-actions';
import { signIn } from 'next-auth/react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

const phoneRegexes: Record<string, RegExp> = {
    '+966': /^5\d{8}$/, // Saudi Arabia
    '+971': /^\d{9}$/, // UAE
    '+965': /^\d{8}$/, // Kuwait
    '+973': /^\d{8}$/, // Bahrain
    '+974': /^\d{8}$/, // Qatar
    '+968': /^\d{8}$/, // Oman
};

const reservedUsernames = ['admin', 'administrator', 'user', 'root', 'support'];
const badWords = ['fuck', 'shit', 'bitch'];

const formSchema = z.object({
    username: z.string().min(3, { message: 'Username must be at least 3 characters' })
        .refine(name => !reservedUsernames.includes(name.toLowerCase()), { message: 'This username is reserved.' })
        .refine(name => !badWords.some(word => name.toLowerCase().includes(word)), { message: 'Username contains inappropriate words.' }),
    email: z.string().email({ message: 'Invalid email address.' }),
    password: z.string()
        .min(8, { message: 'Password must be at least 8 characters.' })
        .regex(/[0-9]/, { message: 'Password must contain at least one number.' })
        .regex(/[^a-zA-Z0-9]/, { message: 'Password must contain at least one symbol.' }),
    password_confirmation: z.string(),
    country_code: z.enum(['+966', '+971', '+965', '+973', '+974', '+968']),
    phone: z.string().min(1, { message: "Phone number is required." }),
    birth_date: z.date({ required_error: "Date of birth is required." }),
}).refine(data => data.password === data.password_confirmation, {
    message: "Passwords do not match.",
    path: ["password_confirmation"],
}).refine(data => {
    const regex = phoneRegexes[data.country_code];
    return regex.test(data.phone);
}, {
    message: "Phone number is not valid for the selected country.",
    path: ["phone"],
});


function SocialLogins({ dictionary, lang }: { dictionary: any, lang: Locale }) {
    const [providers, setProviders] = useState<{ google: boolean, facebook: boolean }>({ google: false, facebook: false });

    useEffect(() => {
        getEnabledSocialLogins().then(setProviders);
    }, []);

    const handleSocialLogin = (provider: 'google' | 'facebook') => {
        signIn(provider, { callbackUrl: `/${lang}` });
    };
    
    if (!providers.google && !providers.facebook) {
        return null;
    }

    return (
        <div className="space-y-4">
            <div className="relative">
                <Separator />
                <span className="absolute left-1/2 -translate-x-1/2 -top-3 bg-background px-2 text-xs text-muted-foreground">
                    {dictionary.orSignUpWith}
                </span>
            </div>
            <div className="flex gap-4">
                {providers.google && (
                    <Button variant="outline" className="w-full" onClick={() => handleSocialLogin('google')}>
                        Google
                    </Button>
                )}
                {providers.facebook && (
                     <Button variant="outline" className="w-full" onClick={() => handleSocialLogin('facebook')}>
                        Facebook
                    </Button>
                )}
            </div>
        </div>
    )
}

function SubmitButton({ dictionary }: { dictionary: any }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" className="w-full h-12 text-base" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : dictionary.createAccountButton}
    </Button>
  );
}


export function SignupForm({ dictionary }: { dictionary: any }) {
  const { toast } = useToast();
  const router = useRouter();
  const params = useParams();
  const lang = params.lang as Locale;
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      password_confirmation: '',
      country_code: '+966',
      phone: '',
      birth_date: undefined,
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => {
        if (value instanceof Date) {
            formData.append(key, value.toISOString());
        } else {
            formData.append(key, value as string);
        }
    });
    formData.append('lang', lang);
    
    const result = await signup(null, formData);
    
    if (result?.error) {
        setServerError(result.error);
        toast({
            title: dictionary.errorTitle,
            description: result.error,
            variant: 'destructive'
        });
    } else if (result?.success) {
        toast({
            title: 'Account Created',
            description: 'Please log in with your new credentials.',
        });
        router.push(`/${lang}/login`);
    }
  }

  return (
    <div className="space-y-6">
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                    control={form.control}
                    name="username"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="sr-only">{dictionary.usernameLabel}</FormLabel>
                            <FormControl>
                                <Input placeholder={dictionary.usernameLabel} {...field} className="h-12" />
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
                            <FormLabel className="sr-only">{dictionary.emailLabel}</FormLabel>
                            <FormControl>
                                <Input type="email" placeholder={dictionary.emailLabel} {...field} className="h-12" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="birth_date"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                        <FormLabel className="sr-only">{dictionary.birthDateLabel}</FormLabel>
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
                                    <span>{dictionary.birthDateLabel}</span>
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
                 <div className="space-y-2">
                    <Label className="sr-only">{dictionary.phoneLabel}</Label>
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
                    name="password"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="sr-only">{dictionary.passwordLabel}</FormLabel>
                            <FormControl>
                                <Input type="password" placeholder={dictionary.passwordLabel} {...field} className="h-12" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="password_confirmation"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="sr-only">{dictionary.confirmPasswordLabel}</FormLabel>
                            <FormControl>
                                <Input type="password" placeholder={dictionary.confirmPasswordLabel} {...field} className="h-12" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <Button type="submit" size="lg" className="w-full h-12 text-base" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? <Loader2 className="animate-spin" /> : dictionary.createAccountButton}
                </Button>
            </form>
        </Form>
        <SocialLogins dictionary={dictionary} lang={lang} />
    </div>
  );
}
