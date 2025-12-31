import Containers from "@/components/Containers";
import { Button } from "@/components/ui/button";
import { Facebook, Instagram, Linkedin, Twitter, Mail, Phone, MapPin } from "lucide-react";
import { useState } from "react";

const socials = [
  { href: "https://facebook.com", icon: <Facebook className="text-blue-500" /> },
  { href: "https://twitter.com", icon: <Twitter className="text-blue-400" /> },
  { href: "https://instagram.com", icon: <Instagram className="text-pink-500" /> },
  { href: "https://linkedin.com", icon: <Linkedin className="text-blue-700" /> },
];

const ContactPage = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    // You can add your API call here
  };

  return (
    <div className="min-h-screen bg-background py-16 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 -z-10 w-1/2 h-1/2 bg-primary/5 rounded-bl-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 -z-10 w-1/2 h-1/2 bg-blue-500/5 rounded-tr-full blur-3xl"></div>

      <Containers>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          {/* Contact Info */}
          <div className="space-y-8">
            <h1 className="text-4xl md:text-5xl font-extrabold text-foreground mb-4">Contact Us</h1>
            <p className="text-lg text-muted-foreground">
              We'd love to hear from you! Reach out for support, feedback, or partnership opportunities.
            </p>
            <div className="space-y-6">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border shadow-sm hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Mail className="text-primary w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Email Us</p>
                  <span className="text-foreground font-semibold">support@ai-mock-interview.com</span>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border shadow-sm hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Phone className="text-primary w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Call Us</p>
                  <span className="text-foreground font-semibold">+1 (555) 123-4567</span>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border shadow-sm hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <MapPin className="text-primary w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Visit Us</p>
                  <span className="text-foreground font-semibold">123 AI Street, Tech City, 12345</span>
                </div>
              </div>
            </div>
            <div className="flex gap-4 mt-6">
              {socials.map((s, i) => (
                <a key={i} href={s.href} target="_blank" rel="noopener noreferrer" className="hover:scale-110 transition-transform p-2 rounded-full bg-secondary hover:bg-secondary/80">
                  {s.icon}
                </a>
              ))}
            </div>
          </div>
          {/* Contact Form */}
          <form
            className="bg-card rounded-2xl shadow-xl border border-border p-8 flex flex-col gap-6"
            onSubmit={handleSubmit}
          >
            <h2 className="text-2xl font-bold text-foreground mb-2">Send a Message</h2>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Name</label>
              <input
                type="text"
                name="name"
                placeholder="Your Name"
                value={form.name}
                onChange={handleChange}
                required
                className="w-full border border-input bg-background rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Email</label>
              <input
                type="email"
                name="email"
                placeholder="Your Email"
                value={form.email}
                onChange={handleChange}
                required
                className="w-full border border-input bg-background rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Message</label>
              <textarea
                name="message"
                placeholder="Your Message"
                value={form.message}
                onChange={handleChange}
                required
                rows={5}
                className="w-full border border-input bg-background rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none transition-all"
              />
            </div>
            <Button
              type="submit"
              size="lg"
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-lg hover:shadow-xl transition-all"
            >
              {submitted ? "Message Sent!" : "Send Message"}
            </Button>
            {submitted && (
              <p className="text-primary font-medium mt-2 text-center">Thank you for reaching out! We'll get back to you soon.</p>
            )}
          </form>
        </div>
      </Containers>
    </div>
  );
};

export default ContactPage;
