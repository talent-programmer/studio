import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { subgroups } from '@/lib/data';
import { MoreHorizontal, Users } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu"

export default function SubgroupsPage() {
  return (
    <div>
      <PageHeader
        title="Subgroup Management"
        description="Create and manage community subgroups."
      >
        <Button>
          Create New Subgroup
        </Button>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>All Subgroups</CardTitle>
          <CardDescription>
            A list of all subgroups within the church.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="hidden sm:table-cell">Description</TableHead>
                <TableHead className="text-center">Members</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subgroups.map((subgroup) => (
                <TableRow key={subgroup.id}>
                  <TableCell className="font-medium">{subgroup.name}</TableCell>
                  <TableCell className="hidden sm:table-cell text-muted-foreground">{subgroup.description}</TableCell>
                  <TableCell className="text-center text-muted-foreground">
                    <div className="flex items-center justify-center gap-1">
                        <Users className="size-4" />
                        <span>{subgroup.memberCount}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Toggle menu</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem>Edit</DropdownMenuItem>
                        <DropdownMenuItem>Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
