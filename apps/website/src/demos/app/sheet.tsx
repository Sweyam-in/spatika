import {
  Button,
  FormField,
  Input,
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@spatika/react";

export default function Demo() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="secondary">Edit customer</Button>
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Edit customer</SheetTitle>
          <SheetDescription>Changes apply to every open invoice.</SheetDescription>
        </SheetHeader>
        <SheetBody>
          <FormField label="Company">
            <Input defaultValue="Copperline" />
          </FormField>
          <FormField label="Billing email">
            <Input type="email" defaultValue="ap@copperline.io" />
          </FormField>
        </SheetBody>
        <SheetFooter>
          <Button>Save changes</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
