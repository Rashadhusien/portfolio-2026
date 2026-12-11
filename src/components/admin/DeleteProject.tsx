'use client';

import { Trash2 } from 'lucide-react';
import { deleteProjectAction } from '@/lib/actions/admin-projects';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog';
import { Button } from './ui/button';

export function DeleteProject({ slug, name }: { slug: string; name: string }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="lg" className="text-red-ink">
          <Trash2 /> Delete project
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {name}?</AlertDialogTitle>
          <AlertDialogDescription>
            It leaves the site (its page /work/{slug} stops working) and waits in the trash for 30 days. To only take it off the site, turn off “Show on the site” instead.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <form action={deleteProjectAction}>
            <input type="hidden" name="slug" value={slug} />
            <Button size="lg" className="w-full bg-red text-on-red mouse:hover:bg-red-ink">
              Delete
            </Button>
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
