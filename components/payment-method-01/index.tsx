"use client";

import { useState } from "react";
import { Loader2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";

import { Icons } from "./icons";

interface CardPaymentMethodProps {
  onComplete?: () => void;
}

export default function CardPaymentMethod({ onComplete }: CardPaymentMethodProps) {
  const [cardNumber, setCardNumber] = useState("4532 1234 5678 9010");
  const [name, setName] = useState("John Doe");
  const [month, setMonth] = useState("12");
  const [year, setYear] = useState("2027");
  const [cvc, setCvc] = useState("123");
  const [isLoading, setIsLoading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\s/g, "");
    const formattedValue = value.replace(/(\d{4})/g, "$1 ").trim();
    setCardNumber(formattedValue);
  };

  const handleComplete = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setIsComplete(true);
      setTimeout(() => {
        onComplete?.();
      }, 500);
    }, 1500);
  };

  return (
    <Card className="w-full md:w-[450px]">
      <CardHeader>
        <CardTitle>Payment Method</CardTitle>
        <CardDescription>Add a new payment method to your account.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        <RadioGroup defaultValue="card" className="grid grid-cols-3 gap-4">
          <div>
            <RadioGroupItem value="card" id="card" className="peer sr-only" aria-label="Card" />
            <Label
              htmlFor="card"
              className="border-muted hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary flex flex-col items-center justify-between rounded-md border-2 bg-transparent p-4">
              <Icons.card className="mb-3 size-6" />
              Card
            </Label>
          </div>

          <div>
            <RadioGroupItem
              value="paypal"
              id="paypal"
              className="peer sr-only"
              aria-label="Paypal"
            />
            <Label
              htmlFor="paypal"
              className="border-muted hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary flex flex-col items-center justify-between rounded-md border-2 bg-transparent p-4">
              <Icons.paypal className="mb-3 size-6" />
              Paypal
            </Label>
          </div>

          <div>
            <RadioGroupItem value="apple" id="apple" className="peer sr-only" aria-label="Apple" />
            <Label
              htmlFor="apple"
              className="border-muted hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary flex flex-col items-center justify-between rounded-md border-2 bg-transparent p-4">
              <Icons.apple className="mb-3 size-6" />
              Apple
            </Label>
          </div>
        </RadioGroup>
        <div className="grid gap-2">
          <Label htmlFor="name">Name on the card</Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="number">Card number</Label>
          <Input
            id="number"
            placeholder=""
            className="font-mono"
            value={cardNumber}
            onChange={handleCardNumberChange}
            maxLength={19}
          />
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="month">Expires</Label>
            <Select value={month} onValueChange={setMonth}>
              <SelectTrigger className="w-full font-mono" id="month" aria-label="Month">
                <SelectValue placeholder="Month" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">January</SelectItem>
                <SelectItem value="2">February</SelectItem>
                <SelectItem value="3">March</SelectItem>
                <SelectItem value="4">April</SelectItem>
                <SelectItem value="5">May</SelectItem>
                <SelectItem value="6">June</SelectItem>
                <SelectItem value="7">July</SelectItem>
                <SelectItem value="8">August</SelectItem>
                <SelectItem value="9">September</SelectItem>
                <SelectItem value="10">October</SelectItem>
                <SelectItem value="11">November</SelectItem>
                <SelectItem value="12">December</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="year">Year</Label>
            <Select value={year} onValueChange={setYear}>
              <SelectTrigger className="w-full font-mono" id="year" aria-label="Year">
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 10 }, (_, i) => (
                  <SelectItem key={i} value={`${new Date().getFullYear() + i}`}>
                    {new Date().getFullYear() + i}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="cvc">CVC</Label>
            <Input id="cvc" placeholder="CVC" className="font-mono" value={cvc} onChange={(e) => setCvc(e.target.value)} />
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button
          className={`w-full transition-colors duration-300 ${isComplete ? 'bg-[#22c55e] hover:bg-[#16a34a]' : ''}`}
          onClick={handleComplete}
          disabled={isLoading || isComplete}
        >
          {isLoading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : isComplete ? (
            <Check className="size-4" />
          ) : (
            'Complete'
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
