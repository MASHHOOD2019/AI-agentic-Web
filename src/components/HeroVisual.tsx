import {useEffect, useState} from 'react';
import {CalendarCheck, Car, CheckCircle2, Dumbbell, FileCheck2, ShoppingBag, Store} from 'lucide-react';
import {SampleConfig} from '../types';

interface HeroVisualProps {
  sample: SampleConfig;
  city: string;
  brandName: string;
  selectedSlot: string;
}

export function HeroVisual({sample, city, brandName, selectedSlot}: HeroVisualProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [sample.id, sample.heroImage]);

  if (sample.heroVisualKind === 'photo' && sample.heroImage && !imgError) {
    return (
      <div className="relative w-full h-full min-h-[300px] lg:min-h-[420px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
        <img
          data-hero-media
          src={sample.heroImage}
          alt={`${brandName} illustrative sample serving ${city}`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover object-center will-change-transform"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/75 via-slate-950/30 to-transparent"
        />
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 text-white">
          <div className="min-w-0">
            <p className="text-xs text-white/85 truncate">{sample.category} (Illustrative Sample)</p>
            <p className="text-sm font-semibold truncate">{brandName} in {city}</p>
          </div>
          <span className="shrink-0 text-xs font-medium bg-white/95 text-slate-900 px-3 py-1.5 rounded-lg">
            {selectedSlot}
          </span>
        </div>
      </div>
    );
  }

  const renderDomainPreview = () => {
    switch (sample.heroVisualKind) {
      case 'auto':
        return (
          <div className="flex flex-col justify-between h-full p-6 sm:p-7 bg-slate-900 text-white">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{backgroundColor: sample.primaryColor}}
                >
                  <Car className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{brandName} Service Bay</p>
                  <p className="text-xs text-slate-300">{city} Sample Workshop</p>
                </div>
              </div>
              <span className="text-xs font-medium text-slate-200">Example Bay Flow</span>
            </div>

            <div className="my-6 space-y-3">
              {sample.services.slice(0, 3).map((srv) => (
                <div
                  key={srv.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-white/8 border border-white/12"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{srv.title}</p>
                    <p className="text-xs text-slate-300 truncate">{srv.benefit}</p>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/15 text-xs text-slate-200">
              <span>Example window: {selectedSlot}</span>
              <span className="font-medium text-white">Illustrative slot preview</span>
            </div>
          </div>
        );

      case 'fitness':
        return (
          <div className="flex flex-col justify-between h-full p-6 sm:p-7 bg-slate-950 text-white">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{backgroundColor: sample.secondaryColor}}
                >
                  <Dumbbell className="w-5 h-5 text-slate-950" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{brandName}</p>
                  <p className="text-xs text-slate-400">{city} Sample Schedule</p>
                </div>
              </div>
              <span className="text-xs font-medium text-lime-400">Example Trial Flow</span>
            </div>

            <div className="my-6 space-y-3">
              {sample.services.slice(0, 3).map((srv) => (
                <div
                  key={srv.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-white/5 border border-white/10"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{srv.title}</p>
                    <p className="text-xs text-slate-400 truncate">{srv.benefit}</p>
                  </div>
                  <span className="text-xs font-medium text-lime-400 shrink-0">Demo Slot</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/12 text-xs text-slate-300">
              <span>Example session: {selectedSlot}</span>
              <span className="text-white font-medium">Illustrative preview</span>
            </div>
          </div>
        );

      case 'legal':
        return (
          <div className="flex flex-col justify-between h-full p-6 sm:p-7 bg-slate-900 text-white">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center">
                  <FileCheck2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{brandName}</p>
                  <p className="text-xs text-slate-300">{city} Sample Consults</p>
                </div>
              </div>
              <span className="text-xs text-slate-300">In-Person or Video</span>
            </div>

            <div className="my-6 space-y-3">
              {sample.services.slice(0, 3).map((srv) => (
                <div
                  key={srv.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-white/8 border border-white/12"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{srv.title}</p>
                    <p className="text-xs text-slate-300 truncate">{srv.benefit}</p>
                  </div>
                  <CalendarCheck className="w-4 h-4 text-slate-300 shrink-0" />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/15 text-xs text-slate-300">
              <span>Example consult: {selectedSlot}</span>
              <span className="text-white font-medium">Structured intake demo</span>
            </div>
          </div>
        );

      case 'ecommerce':
      case 'retail':
      default:
        return (
          <div className="flex flex-col justify-between h-full p-6 sm:p-7 bg-slate-50 text-slate-900">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-white"
                  style={{backgroundColor: sample.primaryColor}}
                >
                  {sample.heroVisualKind === 'ecommerce' ? (
                    <ShoppingBag className="w-5 h-5" />
                  ) : (
                    <Store className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{brandName}</p>
                  <p className="text-xs text-slate-500">{city} Sample Dispatch & Pickup</p>
                </div>
              </div>
              <span className="text-xs font-medium text-slate-600">Demo Workflow</span>
            </div>

            <div className="my-6 space-y-3">
              {sample.services.slice(0, 3).map((srv) => (
                <div
                  key={srv.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-white border border-slate-200"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{srv.title}</p>
                    <p className="text-xs text-slate-500 truncate">{srv.benefit}</p>
                  </div>
                  <CheckCircle2
                    className="w-4 h-4 shrink-0"
                    style={{color: sample.primaryColor}}
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-200 text-xs text-slate-600">
              <span>Example window: {selectedSlot}</span>
              <span className="font-semibold text-slate-900">Illustrative intake flow</span>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="relative w-full h-full min-h-[300px] lg:min-h-[420px] rounded-xl overflow-hidden border border-slate-200">
      {renderDomainPreview()}
    </div>
  );
}
