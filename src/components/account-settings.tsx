"use client";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Trash2, UserRound } from "lucide-react";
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
        window.location.href = "/login";
      },
      onError: (error) => {
        toast.error("Failed to delete account: " + error.message);
      },
    });

  const { data: userData, isLoading, isError, refetch } = trpc.getUser.useQuery();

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
    <div className="max-w-3xl space-y-6 py-7 sm:py-10">
      <h1 className="text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">Account settings</h1>
      {isLoading ? (
        <Loading label="Loading account settings" />
      ) : isError || !userData ? (
        <div role="alert" className="workspace-panel flex flex-wrap items-center gap-3 p-5">
          <p className="text-sm text-muted-foreground">Unable to load your account.</p>
          <Button variant="outline" onClick={() => void refetch()}>Try again</Button>
        </div>
      ) : (
        <>
          <section aria-labelledby="profile-heading" className="workspace-panel">
            <div className="flex items-start gap-3 border-b px-4 py-4 sm:px-6">
              <span className="grid size-9 shrink-0 place-items-center rounded-md border bg-background text-primary">
                <UserRound aria-hidden="true" className="size-4" />
              </span>
              <div>
                <h2 id="profile-heading" className="font-semibold tracking-tight">Profile</h2>
                <p className="mt-0.5 text-sm text-muted-foreground">Manage the name shown in your workspace.</p>
              </div>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-5 px-4 py-5 sm:grid-cols-2 sm:px-6">
                <div className="min-w-0 space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    name="username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    maxLength={255}
                    disabled={isUpdating}
                    className="h-10"
                    required
                  />
                </div>
                <div className="min-w-0 space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" value={userData.email} className="h-10 bg-muted/65" readOnly />
                </div>
              </div>
              <div className="flex justify-end border-t px-4 py-3 sm:px-6">
                <Button type="submit" disabled={isUpdating || !hasChanges || !username.trim()}>
                  {isUpdating ? "Saving…" : "Save changes"}
                </Button>
              </div>
            </form>
          </section>
          <section aria-labelledby="delete-heading" className="workspace-panel flex flex-wrap items-center justify-between gap-4 p-4 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-md border border-destructive/20 bg-destructive/5 text-destructive">
                <Trash2 aria-hidden="true" className="size-4" />
              </span>
              <div>
                <h2 id="delete-heading" className="font-semibold tracking-tight">Delete account</h2>
                <p className="mt-0.5 text-sm text-muted-foreground">Permanently remove your account and meeting history.</p>
              </div>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="border-destructive/25 text-destructive hover:bg-destructive/10" disabled={isDeleting}>
                  {isDeleting ? "Deleting…" : "Delete account"}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                  <AlertDialogDescription>Your meetings, transcripts, and chat history will be permanently deleted.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => deleteUser()} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Delete account
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </section>
        </>
      )}
    </div>
  );
}
