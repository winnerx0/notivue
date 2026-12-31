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
import Loading from "./loading";
import { toast } from "sonner";

export default function AccountSettings() {
  const utilities = trpc.useUtils();
  const { mutate: editUserData, isPending: isUpdating } =
    trpc.editUserData.useMutation({
      onSuccess: () => {
        toast.success("Profile updated successfully!");
        return utilities.getUser.invalidate();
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

  const [username, setUsername] = useState("");

  useEffect(() => {
    if (userData) setUsername(userData.name);
  }, [userData]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const name = username.trim();
    if (!name) return;
    editUserData({ username: name });
  };

  const hasChanges = userData && username.trim() !== userData.name;

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-8 sm:py-12">
      <h1 className="text-4xl font-semibold tracking-tight">Account settings</h1>
      {isLoading ? (
        <Loading />
      ) : (
        <section className="space-y-4">
          <Card className="border border-border shadow-sm rounded-xl w-full">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Profile</CardTitle>
              <CardDescription>
                Update the username shown on your account.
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
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    maxLength={255}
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
                    value={userData?.email ?? ""}
                    readOnly
                  />
                </div>
              </CardContent>
              <CardFooter className="flex justify-end gap-2 mt-4">
                <Button type="submit" disabled={isUpdating || !hasChanges || !username.trim()}>
                  {isUpdating ? "Saving..." : "Save Changes"}
                </Button>
              </CardFooter>
            </form>
          </Card>

          <Card className="border-destructive/25 bg-card">
            <CardHeader>
              <CardTitle className="text-destructive text-lg">
                Delete account
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Permanently delete your account, meetings, transcripts, and chat history.
              </CardDescription>
            </CardHeader>
            <CardFooter>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="destructive"
                    className="text-white"
                    disabled={isDeleting}
                  >
                    {isDeleting ? "Deleting..." : "Delete Account"}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Delete your account?
                    </AlertDialogTitle>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => deleteUser()}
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
