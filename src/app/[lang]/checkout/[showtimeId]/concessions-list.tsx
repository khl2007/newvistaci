
'use client';

import type { Concession } from "@/lib/mock-data";
import { useBookingStore } from "@/hooks/use-booking-store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Plus, Minus } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface ConcessionsListProps {
    concessions: Concession[];
    dictionary: any;
    currency: string;
}

export function ConcessionsList({ concessions, dictionary, currency }: ConcessionsListProps) {
    const { addConcession, removeConcession, selectedConcessions } = useBookingStore();

    const getQuantity = (concessionId: string) => {
        return selectedConcessions.find(c => c.id === concessionId)?.quantity || 0;
    }

    return (
        <Card className="bg-transparent border-none shadow-none">
            <CardHeader>
                <CardTitle>{dictionary.title}</CardTitle>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue="combos" className="w-full">
                    <TabsList className="grid w-full grid-cols-4 bg-card rounded-full h-12">
                        <TabsTrigger value="combos" className="rounded-full h-10">{dictionary.tabs.combos}</TabsTrigger>
                        <TabsTrigger value="popcorn" className="rounded-full h-10">{dictionary.tabs.popcorn}</TabsTrigger>
                        <TabsTrigger value="drinks" className="rounded-full h-10">{dictionary.tabs.drinks}</TabsTrigger>
                        <TabsTrigger value="snacks" className="rounded-full h-10">{dictionary.tabs.snacks}</TabsTrigger>
                    </TabsList>
                    <TabsContent value="combos">
                        <div></div>
                    </TabsContent>
                    <TabsContent value="drinks">
                        <div className="grid grid-cols-2 gap-4 mt-6">
                            {concessions.map((concession) => (
                                <div key={concession.id} className="bg-card border-border rounded-lg p-4 text-center flex flex-col items-center">
                                    <div className="relative aspect-square w-24 h-24 mb-4">
                                        <Image src={concession.imageUrl} alt={concession.name} fill className="object-contain" data-ai-hint={concession.dataAiHint} />
                                    </div>
                                    <div className="flex-1 flex flex-col justify-end items-center">
                                        <h4 className="font-semibold text-sm">{concession.name}</h4>
                                        <p className="text-primary text-xs mb-2">{concession.price.toFixed(2)} {currency}</p>
                                        
                                        <div className="flex items-center justify-center gap-2 mt-2">
                                            <Button size="icon" variant="outline" className="h-8 w-8 rounded-full" onClick={() => removeConcession(concession.id)}>
                                                <Minus className="w-4 h-4" />
                                            </Button>
                                            <span className="font-bold w-4 text-center">{getQuantity(concession.id)}</span>
                                            <Button size="icon" variant="outline" className="h-8 w-8 rounded-full" onClick={() => addConcession(concession)}>
                                                <Plus className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </TabsContent>
                    {/* Add other TabsContent for combos, popcorn, snacks */}
                </Tabs>
            </CardContent>
        </Card>
    )
}
