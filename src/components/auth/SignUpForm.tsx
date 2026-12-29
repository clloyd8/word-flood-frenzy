import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { USERNAME_MESSAGES, usernameFormatError, usernameToEmail } from "@/lib/username";
import { checkUsername } from "@/lib/username-check";

interface SignUpFormProps {
  onSuccess: () => void;
}

const SignUpForm = ({ onSuccess }: SignUpFormProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const form = useForm({
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const onSubmit = async (values: { username: string; password: string }) => {
    const username = values.username.trim();
    const formatError = usernameFormatError(username);
    if (formatError) {
      form.setError("username", { message: formatError });
      return;
    }
    if (values.password.length < 6) {
      form.setError("password", { message: "Use at least 6 characters." });
      return;
    }
    setIsLoading(true);
    try {
      // The backend enforces the same rules at sign-up; asking first gives a clear reason.
      const problem = await checkUsername(username);
      if (problem) {
        form.setError("username", { message: USERNAME_MESSAGES[problem] });
        return;
      }

      const { error: signUpError } = await supabase.auth.signUp({
        email: usernameToEmail(username),
        password: values.password,
        options: {
          data: {
            username,
          },
        },
      });

      if (signUpError) {
        const message = signUpError.message.toLowerCase();
        if (message.includes("already registered")) {
          form.setError("username", { message: USERNAME_MESSAGES.taken });
          return;
        }
        if (message.includes("password")) {
          form.setError("password", { message: "That password can't be used. Try a longer or less common one." });
          return;
        }
        // The name may have been taken or refused between the check and sign-up.
        const recheck = await checkUsername(username).catch(() => null);
        if (recheck) {
          form.setError("username", { message: USERNAME_MESSAGES[recheck] });
          return;
        }
        throw new Error("Couldn't create your account. Please try again.");
      }

      toast({
        title: "Welcome!",
        description: "Your account has been created successfully.",
      });
      onSuccess();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Couldn't create your account. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <FormControl>
                <Input placeholder="Choose a username" className="bg-white" autoComplete="username" autoCapitalize="none" maxLength={20} {...field} />
              </FormControl>
              <FormDescription>Other users can see your username. Don't use your real name.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input type="password" placeholder="Choose a password" className="bg-white" autoComplete="new-password" {...field} />
              </FormControl>
              <FormDescription>Remember your password. It can't be recovered.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" disabled={isLoading}>
          {isLoading ? "Creating account..." : "Sign Up"}
        </Button>
      </form>
    </Form>
  );
};

export default SignUpForm;