import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { motion, AnimatePresence } from "framer-motion";

const articles = [
  {
    title: "Importanța unui somn odihnitor pentru imunitate",
    excerpt:
      "Descoperă cum somnul influențează sănătatea sistemului imunitar și ce poți face pentru a dormi mai bine.",
    image:
      "https://plus.unsplash.com/premium_photo-1666358432775-fc087922c744?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8c29tbnxlbnwwfHwwfHx8MA%3D%3D",
  },
  {
    title: "Alimentația echilibrată: 5 reguli esențiale",
    excerpt:
      "O dietă corectă poate preveni numeroase afecțiuni. Iată câteva principii simple care fac diferența.",
    image:
      "https://images.unsplash.com/photo-1458303210916-a83c4b8538e1?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8YWxpbWVudGF0aWV8ZW58MHx8MHx8fDA%3D",
  },
  {
    title: "De ce este importantă hidratarea zilnică",
    excerpt:
      "Apa are un rol vital în organism. Află de ce trebuie să bei apă constant și cum să recunoști semnele deshidratării.",
    image:
      "https://plus.unsplash.com/premium_photo-1729537378593-c671a38972ea?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8aGlkcmF0YXJlfGVufDB8fDB8fHww",
  },
  {
    title: "Mișcarea fizică: beneficii zilnice pentru sănătate",
    excerpt:
      "Exercițiile fizice regulate îmbunătățesc starea generală, cresc energia și reduc riscurile bolilor cronice.",
    image:
      "https://plus.unsplash.com/premium_photo-1685366454253-cb705836c5a8?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OXx8c3BvcnR8ZW58MHx8MHx8fDA%3D",
  },
  {
    title: "Cum reducem stresul în viața de zi cu zi",
    excerpt:
      "Tehnici simple de gestionare a stresului care pot face diferența: respirație conștientă, pauze, natură.",
    image: "https://images.unsplash.com/photo-1525097487452-6278ff080c31",
  },
  {
    title: "Importanța controalelor medicale periodice",
    excerpt:
      "Verificările regulate pot depista din timp problemele de sănătate. Nu amâna prevenția!",
    image:
      "https://images.unsplash.com/photo-1530497610245-94d3c16cda28?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8N3x8bWVkaWNhbHxlbnwwfHwwfHx8MA%3D%3D",
  },
  {
    title: "Imunitatea naturală vs. suplimente alimentare",
    excerpt:
      "Care sunt cele mai bune metode de a susține sistemul imunitar? Natural sau suplimentat?",
    image: "https://images.unsplash.com/photo-1588776814787-3f45b5c3083e",
  },
  {
    title: "Gătitul sănătos acasă: rapid și gustos",
    excerpt:
      "Află cum să pregătești mese sănătoase și rapide, chiar și în cele mai aglomerate zile.",
    image: "https://images.unsplash.com/photo-1506368083636-6defb67639d8",
  },
  {
    title: "Sănătatea mintală: ce înseamnă și cum o protejăm",
    excerpt:
      "Psihicul are nevoie de îngrijire. Vorbim deschis despre echilibru emoțional și prevenție.",
    image: "https://images.unsplash.com/photo-1512314889357-e157c22f938d",
  },
];

const Blog = () => {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="patients"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
        className="container mx-auto px-4 py-8 min-h-screen"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground">
            Articole despre sănătate
          </h1>
          <p className="text-muted-foreground mt-2">
            Rămâi informat cu sfaturi utile pentru o viață mai sănătoasă.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="h-full flex flex-col overflow-hidden">
                <img
                  src={`${article.image}?auto=format&fit=crop&w=800&q=80`}
                  alt={article.title}
                  className="h-40 w-full object-cover"
                />
                <CardHeader>
                  <CardTitle className="text-lg">{article.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <p className="text-sm text-muted-foreground">
                    {article.excerpt}
                  </p>
                  <Button variant="outline" className="w-fit self-start">
                    Citește mai mult
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default Blog;
