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
    title: "Why restful sleep matters for immunity",
    excerpt:
      "Learn how sleep affects your immune system and what you can do to sleep better.",
    image:
      "https://plus.unsplash.com/premium_photo-1666358432775-fc087922c744?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8c29tbnxlbnwwfHwwfHx8MA%3D%3D",
  },
  {
    title: "Balanced eating: 5 essential rules",
    excerpt:
      "A good diet can prevent many conditions. Here are a few simple principles that make a difference.",
    image:
      "https://images.unsplash.com/photo-1458303210916-a83c4b8538e1?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8YWxpbWVudGF0aWV8ZW58MHx8MHx8fDA%3D",
  },
  {
    title: "Why daily hydration matters",
    excerpt:
      "Water plays a vital role in the body. Find out why you should drink water regularly and how to spot the signs of dehydration.",
    image:
      "https://plus.unsplash.com/premium_photo-1729537378593-c671a38972ea?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8aGlkcmF0YXJlfGVufDB8fDB8fHww",
  },
  {
    title: "Physical activity: everyday health benefits",
    excerpt:
      "Regular exercise improves overall wellbeing, boosts energy and lowers the risk of chronic disease.",
    image:
      "https://plus.unsplash.com/premium_photo-1685366454253-cb705836c5a8?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OXx8c3BvcnR8ZW58MHx8MHx8fDA%3D",
  },
  {
    title: "How to reduce stress in everyday life",
    excerpt:
      "Simple stress-management techniques that can make a difference: mindful breathing, breaks, time outdoors.",
    image: "https://images.unsplash.com/photo-1525097487452-6278ff080c31",
  },
  {
    title: "Why regular check-ups matter",
    excerpt:
      "Regular check-ups can catch health problems early. Don't put off prevention!",
    image:
      "https://images.unsplash.com/photo-1530497610245-94d3c16cda28?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8N3x8bWVkaWNhbHxlbnwwfHwwfHx8MA%3D%3D",
  },
  {
    title: "Natural immunity vs. dietary supplements",
    excerpt:
      "What are the best ways to support your immune system? Naturally or with supplements?",
    image: "https://images.unsplash.com/photo-1588776814787-3f45b5c3083e",
  },
  {
    title: "Healthy cooking at home: quick and tasty",
    excerpt:
      "Learn how to make quick, healthy meals, even on your busiest days.",
    image: "https://images.unsplash.com/photo-1506368083636-6defb67639d8",
  },
  {
    title: "Mental health: what it means and how to protect it",
    excerpt:
      "Your mind needs care too. An open conversation about emotional balance and prevention.",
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
            Health articles
          </h1>
          <p className="text-muted-foreground mt-2">
            Stay informed with practical tips for a healthier life.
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
                    Read more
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
