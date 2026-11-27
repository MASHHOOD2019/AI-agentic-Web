import {
  Briefcase,
  Calendar,
  Car,
  Clock,
  Droplet,
  Dumbbell,
  FileText,
  Heart,
  Home,
  Key,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Thermometer,
  Truck,
  Utensils,
  Wrench,
  Zap,
} from 'lucide-react';
import {ServiceIconKey} from '../types';

interface ServiceIconProps {
  name: ServiceIconKey;
  className?: string;
}

export function ServiceIcon({name, className = 'w-5 h-5'}: ServiceIconProps) {
  switch (name) {
    case 'wrench':
      return <Wrench className={className} />;
    case 'thermometer':
      return <Thermometer className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'droplet':
      return <Droplet className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'shield':
      return <ShieldCheck className={className} />;
    case 'calendar':
      return <Calendar className={className} />;
    case 'home':
      return <Home className={className} />;
    case 'key':
      return <Key className={className} />;
    case 'utensils':
      return <Utensils className={className} />;
    case 'shopping-bag':
      return <ShoppingBag className={className} />;
    case 'truck':
      return <Truck className={className} />;
    case 'briefcase':
      return <Briefcase className={className} />;
    case 'file-text':
      return <FileText className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'dumbbell':
      return <Dumbbell className={className} />;
    case 'car':
      return <Car className={className} />;
    case 'clock':
      return <Clock className={className} />;
    case 'search':
      return <Search className={className} />;
    case 'tag':
      return <Tag className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}
