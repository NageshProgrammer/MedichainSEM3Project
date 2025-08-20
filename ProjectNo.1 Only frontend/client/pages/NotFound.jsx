import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Home, AlertTriangle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center p-4">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 bg-white/80 backdrop-blur-sm border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <Link to="/" className="flex items-center space-x-2">
            <Shield className="h-8 w-8 text-purple-600" />
            <span className="text-2xl font-bold text-gray-900">MediChain</span>
          </Link>
        </div>
      </div>

      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="h-8 w-8 text-red-600" />
          </div>
          <div>
            <CardTitle className="text-3xl font-bold text-gray-900">404</CardTitle>
            <CardDescription className="text-gray-600 mt-2 text-lg">
              Page Not Found
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 text-center">
          <p className="text-gray-600">
            The page you're looking for doesn't exist or has been moved.
          </p>

          <div className="space-y-3">
            <Link to="/" className="block">
              <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white">
                <Home className="h-4 w-4 mr-2" />
                Back to Homepage
              </Button>
            </Link>
            
            <div className="text-sm text-gray-500">
              Or try accessing:
            </div>
            
            <div className="space-y-2">
              <Link to="/patient/login" className="block">
                <Button variant="outline" size="sm" className="w-full">
                  Patient Portal
                </Button>
              </Link>
              <Link to="/hospital/login" className="block">
                <Button variant="outline" size="sm" className="w-full">
                  Hospital System
                </Button>
              </Link>
              <Link to="/insurance/login" className="block">
                <Button variant="outline" size="sm" className="w-full">
                  Insurance Portal
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
