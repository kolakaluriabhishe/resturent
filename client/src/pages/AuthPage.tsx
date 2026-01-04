import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import { useState } from "react";
import { Loader2 } from "lucide-react";

export default function AuthPage() {
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);

  const handleLogin = (role: 'admin' | 'customer') => {
    setLoading(true);
    // Simulate auth delay
    setTimeout(() => {
      setLoading(false);
      if (role === 'admin') setLocation('/admin/dashboard');
      else setLocation('/menu');
    }, 1000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <Card className="w-full max-w-md shadow-xl border-border/50">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="text-3xl font-display">Welcome Back</CardTitle>
          <CardDescription>Sign in to your account to continue</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="customer" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="customer">Customer</TabsTrigger>
              <TabsTrigger value="admin">Admin</TabsTrigger>
            </TabsList>
            
            <TabsContent value="customer" className="space-y-4">
              <div className="bg-accent/50 p-4 rounded-lg text-sm text-muted-foreground mb-4">
                <p><strong>Demo Mode:</strong> No actual login required. Click "Sign In" to enter as a Customer.</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email-c">Email</Label>
                <Input id="email-c" type="email" placeholder="you@example.com" disabled />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password-c">Password</Label>
                <Input id="password-c" type="password" disabled />
              </div>
              <Button className="w-full h-11" onClick={() => handleLogin('customer')} disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Sign In as Customer
              </Button>
            </TabsContent>
            
            <TabsContent value="admin" className="space-y-4">
              <div className="bg-accent/50 p-4 rounded-lg text-sm text-muted-foreground mb-4">
                <p><strong>Demo Mode:</strong> Click "Sign In" to access the Admin Dashboard.</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email-a">Admin Email</Label>
                <Input id="email-a" type="email" placeholder="admin@restaurant.com" disabled />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password-a">Password</Label>
                <Input id="password-a" type="password" disabled />
              </div>
              <Button className="w-full h-11" onClick={() => handleLogin('admin')} disabled={loading}>
                 {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Sign In as Admin
              </Button>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
