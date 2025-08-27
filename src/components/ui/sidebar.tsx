
"use client"

import * as React from "react"
import { PanelLeft } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type SidebarContextType = {
    isMobileMenuOpen: boolean;
    setIsMobileMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

const SidebarContext = React.createContext<SidebarContextType | undefined>(undefined);

export const useSidebar = () => {
    const context = React.useContext(SidebarContext);
    if (!context) {
        throw new Error("useSidebar must be used within a SidebarProvider");
    }
    return context;
};

export const SidebarProvider = ({ children }: { children: React.ReactNode }) => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

    return (
        <SidebarContext.Provider value={{ isMobileMenuOpen, setIsMobileMenuOpen }}>
            {children}
        </SidebarContext.Provider>
    );
};

export const Sidebar = ({ children, className }: { children: React.ReactNode, className?: string }) => {
    const { isMobileMenuOpen } = useSidebar();
    
    return (
        <aside className={cn(
            "fixed top-0 left-0 z-20 h-full w-64 -translate-x-full transition-transform md:translate-x-0 bg-sidebar text-sidebar-foreground border-r border-sidebar-border",
            isMobileMenuOpen && "translate-x-0",
            className
        )}>
           <div className="flex h-full flex-col">
             {children}
           </div>
        </aside>
    );
};
Sidebar.displayName = "Sidebar";

export const SidebarTrigger = ({ className, ...props }: React.ComponentProps<typeof Button>) => {
    const { setIsMobileMenuOpen } = useSidebar();
    return (
        <Button 
            variant="ghost" 
            size="icon"
            className={cn("md:hidden", className)}
            onClick={() => setIsMobileMenuOpen(true)}
            {...props}
        >
            <PanelLeft className="h-5 w-5" />
            <span className="sr-only">Toggle Menu</span>
        </Button>
    )
}
SidebarTrigger.displayName = "SidebarTrigger";

export const SidebarHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
    <div ref={ref} className={cn("p-4 border-b border-sidebar-border h-16 flex items-center shrink-0", className)} {...props} />
));
SidebarHeader.displayName = "SidebarHeader";

export const SidebarContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex-1 overflow-y-auto p-2", className)} {...props} />
));
SidebarContent.displayName = "SidebarContent";

export const SidebarMenu = React.forwardRef<HTMLUListElement, React.HTMLAttributes<HTMLUListElement>>(({ className, ...props }, ref) => (
    <ul ref={ref} className={cn("space-y-1", className)} {...props} />
));
SidebarMenu.displayName = "SidebarMenu";

export const SidebarMenuItem = React.forwardRef<HTMLLIElement, React.HTMLAttributes<HTMLLIElement>>(({ className, ...props }, ref) => (
    <li ref={ref} className={cn("", className)} {...props} />
));
SidebarMenuItem.displayName = "SidebarMenuItem";

export const SidebarMenuButton = React.forwardRef<
    HTMLButtonElement,
    React.ButtonHTMLAttributes<HTMLButtonElement> & { isActive?: boolean }
>(({ className, isActive, ...props }, ref) => (
    <button
        ref={ref}
        className={cn(
            "w-full text-left flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
            isActive
                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
            className
        )}
        {...props}
    />
));
SidebarMenuButton.displayName = "SidebarMenuButton";


export const SidebarSeparator = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLHRElement>
>(({ className, ...props }, ref) => (
  <hr ref={ref} className={cn("my-2 border-sidebar-border", className)} {...props} />
));
SidebarSeparator.displayName = "SidebarSeparator"

export const SidebarInset = ({ children }: { children: React.ReactNode }) => {
    return (
        <div className="flex flex-1 flex-col overflow-hidden">
            {children}
        </div>
    );
};
SidebarInset.displayName = "SidebarInset";
