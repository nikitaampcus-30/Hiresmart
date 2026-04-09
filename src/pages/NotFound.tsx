import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Zap } from "lucide-react";

const NotFound = () => {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="text-center">
        <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-6">
          <Zap className="w-7 h-7 text-primary-foreground" />
        </div>
        <h1 className="text-6xl font-extrabold text-foreground mb-2">404</h1>
        <h2 className="text-xl font-semibold text-foreground mb-2">Page not found</h2>
        <p className="text-sm text-muted-foreground mb-6 max-w-sm mx-auto">The page you're looking for doesn't exist or has been moved.</p>
        <Link to="/"><Button>Back to Home</Button></Link>
      </div>
    </div>
  );
};

export default NotFound;
