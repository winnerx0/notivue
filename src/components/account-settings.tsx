"use client";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { trpc } from "@/utils/trpc";
import { authClient } from "@/lib/auth-client";
import type { User } from "better-auth";
import Loading from "./loading";
import { toast } from "sonner";

export default function AccountSettings() {
  const { mutateAsync: editUserData, isPending: isUpdating } =
    trpc.editUserData.useMutation({
      onSuccess: () => {
        toast.success("Profile updated successfully!");
      },
      onError: (error) => {
        toast.error("Failed to update profile: " + error.message);
      },
    });

  const { mutate: deleteUser, isPending: isDeleting } =
    trpc.deleteUser.useMutation({
      onSuccess: () => {
        toast.success("Account deleted successfully");
        // Redirect to login or home page
        window.location.href = "/login";
      },
      onError: (error) => {
        toast.error("Failed to delete account: " + error.message);
      },
    });

  const { data: userData, isLoading } = trpc.getUser.useQuery();

  const [form, setForm] = useState<{
    username: string;
    email: string;
  }>({
    username: "",
    email: "",
  });

  // Initialize form with user data when it loads
  useEffect(() => {
    if (userData) {
      setForm({
        username: userData.name || "",
        email: userData.email || "",
      });
    }
  }, [userData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!form.username.trim() || !form.email.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      await editUserData({
        username: form.username.trim(),
        email: form.email.trim(),
      });
    } catch (error) {
      console.error("Update failed:", error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCancel = () => {
    // Reset form to original user data
    if (userData) {
      setForm({
        username: userData.name || "",
        email: userData.email || "",
      });
    }
  };

  const handleDeleteAccount = () => {
    deleteUser();
  };

  // Check if form has changes
  const hasChanges =
    userData &&
    (form.username !== (userData.name || "") ||
      form.email !== (userData.email || ""));

  return (
    <div className="container mx-auto max-w-lg p-6 space-y-6 h-[calc(100dvh-64px)]">
      {isLoading ? (
        <Loading />
      ) : (
        <section className="flex flex-col gap-2 h-full items-center justify-center w-full">
          {/* Account Info */}
          <Card className="border border-border shadow-sm rounded-xl w-full">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Profile</CardTitle>
              <CardDescription>
                Update your username and email associated with your account.
              </CardDescription>
            </CardHeader>
            <Separator />
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-5 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    name="username"
                    value={form.username}
                    onChange={handleChange}
                    placeholder="Enter your username"
                    disabled={isUpdating}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    disabled={isUpdating}
                    required
                  />
                </div>
              </CardContent>
              <CardFooter className="flex justify-end gap-2 mt-4">
                {/* <Button
                  variant="outline"
                  type="button"
                  onClick={handleCancel}
                  disabled={isUpdating || !hasChanges}
                >
                  Cancel
                </Button> */}
                <Button type="submit" disabled={isUpdating || !hasChanges}>
                  {isUpdating ? "Saving..." : "Save Changes"}
                </Button>
              </CardFooter>
            </form>
          </Card>

          {/* Danger Zone */}
          <Card className="border border-destructive/40 bg-destructive/5 rounded-xl w-full">
            <CardHeader>
              <CardTitle className="text-destructive text-lg">
                Danger Zone
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Once you delete your account, there is no going back. Please be
                certain.
              </CardDescription>
            </CardHeader>
            <CardFooter>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="destructive"
                    className="w-full text-white"
                    disabled={isDeleting}
                  >
                    {isDeleting ? "Deleting..." : "Delete Account"}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Are you absolutely sure?
                    </AlertDialogTitle>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDeleteAccount}
                      className="bg-destructive text-white hover:bg-destructive/90"
                    >
                      Delete Account
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardFooter>
          </Card>
        </section>
      )}
    </div>
  );
}
