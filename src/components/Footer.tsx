import React from 'react'
import { Link } from "react-router-dom";
import Containers from "@/components/Containers";
import { MainRoutes } from '@/lib/helper';
import { Facebook, Instagram, Linkedin, Twitter } from 'lucide-react';

interface SocialLinkProps {
  href: string;
  icon: React.ReactNode;
}

const SocialLink: React.FC<SocialLinkProps> = ({ href, icon }) => {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`text-muted-foreground hover:text-primary transition-colors`}
    >
      {icon}
    </a>
  );
};

interface FooterLinkProps {
  to:string;
  children: React.ReactNode;
}

const FooterLink: React.FC<FooterLinkProps> = ({ to, children }) => {
  return (
    <li>
      <Link
        to={to}
        className="text-muted-foreground hover:text-foreground transition-colors">
          {children}
        </Link>
    </li>
  );
};


export const Footer = () => {
  return (
    <div className="w-full bg-muted/30 border-t py-12">
      <Containers>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* First column */}
          <div className="space-y-4">
             <h3 className="font-bold text-lg text-foreground">Career Guidance</h3>
             <p className="text-muted-foreground text-sm">
               Empowering your career journey with AI-driven mock interviews and personalized feedback.
             </p>
             <div className="flex gap-4">
                <SocialLink href="#" icon={<Facebook className="w-5 h-5" />} />
                <SocialLink href="#" icon={<Twitter className="w-5 h-5" />} />
                <SocialLink href="#" icon={<Instagram className="w-5 h-5" />} />
                <SocialLink href="#" icon={<Linkedin className="w-5 h-5" />} />
             </div>
          </div>

          {/* Second column */}
          <div>
            <h3 className="font-bold text-lg text-foreground mb-4">Platform</h3>
            <ul className="space-y-2">
              {MainRoutes.map(route => (
                <FooterLink key={route.href} to={route.href}>{route.label}</FooterLink>
              ))}
            </ul>
          </div>

          {/* Third column */}
          <div>
            <h3 className="font-bold text-lg text-foreground mb-4">Resources</h3>
            <ul className="space-y-2">
              <FooterLink to="/blog">Blog</FooterLink>
              <FooterLink to="/careers">Careers</FooterLink>
              <FooterLink to="/support">Support</FooterLink>
              <FooterLink to="/privacy">Privacy Policy</FooterLink>
            </ul>
          </div>

          {/* Fourth column */}
          <div>
             <h3 className="font-bold text-lg text-foreground mb-4">Newsletter</h3>
             <p className="text-muted-foreground text-sm mb-4">
               Subscribe to get the latest interview tips and updates.
             </p>
             <form className="flex gap-2">
               <input 
                 type="email" 
                 placeholder="Enter your email" 
                 className="flex-1 bg-background border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
               />
               <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-primary/90 transition-colors">
                 Subscribe
               </button>
             </form>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t text-center text-muted-foreground text-sm">
          <p>&copy; {new Date().getFullYear()} Career Guidance. All rights reserved.</p>
        </div>
      </Containers>
    </div>
  );
};

