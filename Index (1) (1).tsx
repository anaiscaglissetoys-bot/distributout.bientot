import { Link, useNavigate } from "react-router-dom";
import { useState, useMemo, useEffect } from "react";
import { MapPin, Clock, ShoppingBag, Shield, ArrowRight, Search, Navigation, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CategoryTabs } from "@/components/CategoryTabs";
import { ProductCard } from "@/components/ProductCard";
import { useDistributorsData } from "@/hooks/useDistributorsData";
import { supabase } from "@/integrations/supabase/client";
import logoAsset from "@/assets/distributout-logo.png.asset.json";
const defaultLogo = logoAsset.url;
import defaultIllustration from "@/assets/distributeur-illustration.png";
import cbdLeMansPhoto from "@/assets/cbd-le-mans-face.jpg";
import arnagePhoto from "@/assets/arnage.jpg";

const fallbackImages: Record<string, string> = {
  'le-mans-nord': cbdLeMansPhoto,
  'arnage': arnagePhoto,
};

export default function Index() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [locating, setLocating] = useState(false);
  const { distributors } = useDistributorsData();
  const [logo, setLogo] = useState<string>(defaultLogo);
  const [distributeurIllustration, setDistributeurIllustration] = useState<string>(defaultIllustration);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("site_content")
        .select("key,value")
        .in("key", ["home_logo_url", "home_illustration_url"]);
      (data ?? []).forEach((r: any) => {
        if (r.key === "home_logo_url" && r.value) setLogo(r.value);
        if (r.key === "home_illustration_url" && r.value) setDistributeurIllustration(r.value);
      });
    })();
  }, []);

  const allProducts = useMemo(() => {
    const seen = new Set<string>();
    const products: import("@/data/products").Product[] = [];
    for (const dist of distributors) {
      for (const p of dist.products) {
        if (p.inStock && !seen.has(p.name)) {
          seen.add(p.name);
          products.push(p);
        }
      }
    }
    return products;
  }, [distributors]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/recherche?q=${encodeURIComponent(q)}` : "/recherche");
  };

  const requestLocation = () => {
    if (!navigator.geolocation) {
      toast({ title: "Géolocalisation indisponible", description: "Votre navigateur ne supporte pas la géolocalisation." });
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const { latitude, longitude } = pos.coords;
        navigate(`/recherche?lat=${latitude}&lng=${longitude}`);
      },
      (err) => {
        setLocating(false);
        toast({ title: "Impossible de vous localiser", description: err.message, variant: "destructive" });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <>
      {/* Hero Section */}
      <section className="relative py-12 md:py-16 overflow-hidden gradient-teal">
        <div className="container relative px-4 md:px-6">
          <div className="max-w-3xl mx-auto text-center text-white space-y-6">
            <div className="relative flex flex-col items-center">
              <img
                src={logo}
                alt="Distribu'tout"
                className="relative z-10 h-32 md:h-44 lg:h-52 w-auto -mb-10 md:-mb-14 lg:-mb-16"
              />
              <img
                src={distributeurIllustration}
                alt="Illustration d'un distributeur automatique Distribu'tout"
                className="relative z-0 w-56 md:w-72 lg:w-80 h-auto drop-shadow-2xl"
                loading="eager"
              />
            </div>

            <div className="space-y-3">
              <h1 className="font-display font-semibold text-xl md:text-2xl lg:text-3xl tracking-tight">
                Vos produits du quotidien, <span className="text-secondary">24h/24</span>
              </h1>
              <p className="text-base md:text-lg text-white/90">
                CBD, Puffs, Snacks, Boissons et plus encore. Distributeurs automatiques au Mans, ouverts 7j/7.
              </p>
            </div>

            <form onSubmit={submitSearch} className="max-w-xl mx-auto mt-6">
              <div className="relative flex items-center">
                <Search className="absolute left-4 h-5 w-5 text-muted-foreground" />
                <Input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Chercher un produit (CBD, Puff, Coca...)"
                  className="pl-12 pr-32 h-14 text-base bg-white text-foreground"
                />
                <Button
                  type="submit"
                  className="absolute right-2 h-10 gap-2 bg-secondary text-secondary-foreground hover:bg-secondary/90"
                >
                  <Search className="h-4 w-4" />
                  Chercher
                </Button>
              </div>
            </form>

            <Button
              onClick={requestLocation}
              disabled={locating}
              variant="outline"
              className="gap-2 bg-white/10 border-white/30 text-white hover:bg-white/20 hover:text-white"
            >
              {locating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Navigation className="h-4 w-4" />}
              Me localiser pour voir le distributeur le plus proche
            </Button>
          </div>
        </div>
      </section>

      {/* Category tabs */}
      <CategoryTabs />

      {/* Products */}
      <section className="py-12 md:py-16">
        <div className="container px-4 md:px-6">
          <h2 className="font-display font-bold text-2xl md:text-3xl text-center mb-8 md:mb-10">Nos produits</h2>
          {allProducts.length === 0 ? (
            <p className="text-center text-muted-foreground">Aucun produit disponible pour le moment.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {allProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Distributors with Photos */}
      <section className="py-12 md:py-16">
        <div className="container px-4 md:px-6">
          <h2 className="font-display font-bold text-2xl md:text-3xl text-center mb-8 md:mb-10">Nos distributeurs</h2>
          <div className="grid gap-8 md:grid-cols-2 max-w-5xl mx-auto">
            {distributors.map((dist) => (
              <Card key={dist.id} className="group hover:shadow-xl transition-all border-primary/10 overflow-hidden">
                {/* Photo du distributeur */}
                <div className="aspect-square overflow-hidden bg-muted">
                  <img 
                    src={fallbackImages[dist.slug] ?? fallbackImages['le-mans-nord']} 
                    alt={`Distributeur ${dist.name}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-display font-bold text-xl">{dist.name}</h3>
                      <p className="text-sm text-muted-foreground">{dist.address}, {dist.postalCode} {dist.city}</p>
                    </div>
                    <div className="w-10 h-10 bg-secondary/20 rounded-full flex items-center justify-center">
                      <MapPin className="h-5 w-5 text-primary" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-success" />
                    <span className="font-medium text-success">{dist.openHours}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{dist.totalSlots} produits disponibles</p>
                  <Button asChild className="w-full gap-2 group-hover:gap-3 transition-all">
                    <Link to={`/${dist.slug}`}>
                      Voir les produits
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 md:py-16 bg-muted/30">
        <div className="container px-4 md:px-6">
          <div className="grid gap-6 grid-cols-1">
            {[
              { icon: Clock, title: "Ouvert 24h/24", desc: "Accédez à vos produits à tout moment, même les jours fériés." },
              { icon: ShoppingBag, title: "Large choix", desc: "CBD, Puffs, Snacks, Boissons, Pharma et articles plaisir." },
              { icon: Shield, title: "Paiement sécurisé", desc: "CB, sans contact et espèces acceptés." },
            ].map((feature, i) => (
              <Card key={i} className="border-0 shadow-sm">
                <CardContent className="pt-6 text-center space-y-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Contact */}
      <section className="py-12 md:py-16 gradient-teal">
        <div className="container px-4 md:px-6 text-center text-white">
          <h2 className="font-display font-bold text-2xl md:text-3xl mb-4">Une idée de produit ?</h2>
          <p className="text-white/80 mb-6">Dites-nous ce que vous aimeriez trouver dans nos distributeurs !</p>
          <Button asChild variant="secondary" className="rounded-full h-12 px-8 gap-2 text-base font-semibold shadow-lg shadow-secondary/25 hover:shadow-xl hover:shadow-secondary/30 transition-all">
            <Link to="/contact">
              Proposer une idée
              <ArrowRight className="h-5 w-5" />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}
