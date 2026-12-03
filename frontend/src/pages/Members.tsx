import { Separator } from '@/components/ui/separator';
import axios from 'axios';
import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { EllipsisVertical, Search, SquareArrowRightExit } from 'lucide-react';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@/components/ui/tabs';
import { Spinner } from '@/components/ui/spinner';
import MemberDialog from '@/components/MemberDialog';
import { capitalizeFirst } from '@/utils';

const Members = () => {

  const { projectID } = useParams();
  const Id = Number(projectID);

  const [members, setMembers] = useState<{
    username: string,
    role: string,
    joinedAt: string
  }[]
  >([]);

  const [invitations, setInvitations] = useState<{
    invitedBy: string,
    invitedUser: string,
    status: string
  }[]
  >([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getMembers = async () => {
      const response = await axios.get(`http://localhost:3000/projects/${Id}/members`);
      setMembers(response.data);
      setLoading(false);

      const invs = await axios.get(`http://localhost:3000/projects/${Id}/invitations`);
      setInvitations(invs.data);


    }

    getMembers();
  }, [])

  return (
    <div className='min-h-screen px-10 py-5 bg-neutral-900'>
      <div className='flex items-center justify-center'>
        <div className='text-2xl font-medium text-neutral-100'> Collaborate </div>
        <div className='ml-auto flex gap-3'>
          <button className='py-3 px-3 h-fit leading-none text-neutral-100 hover:bg-neutral-800 transition-colors duration-200 text-sm rounded-full font-medium cursor-pointer border border-neutral-800'>
            <div className='flex items-center gap-1'>
              <SquareArrowRightExit className='h-3 w-3' /> <div>Export</div>
            </div>
          </button>
          
          <MemberDialog />
        </div>
      </div>

      <Tabs className="mt-5">
        <TabsList variant="underline" className=" ">
          <TabsTab value="val-1" className="w-40">Members</TabsTab>
          <TabsTab value="val-2" className="w-40">Invitations</TabsTab>
        </TabsList>
        {/* <Separator  className="my-0"/> */}
        <TabsPanel className="" value="val-1">
          <div className='mt-5'>
            <div className="relative">
              <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

              <input
                type="text"
                value=""
                onChange={() => { }}
                placeholder="Search segment by name, key or description..."
                className="h-8 w-120 rounded-sm border pl-8 text-sm border-neutral-800 text-neutral-100"
              />
            </div>
          </div>

          {loading ? <div className='flex items-center justify-center h-100 w-220'> <Spinner /> </div> : <div>
            <div className=' border-red-300  mt-10'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead className="">Joined</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className='text-foreground'>

                  {members.map((member, idx) => (

                    <TableRow>
                      <TableCell className=""> {member.username} </TableCell>
                      <TableCell> {member.role} </TableCell>
                      <TableCell className="">
                        {new Date(member.joinedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell> <button className='cursor-pointer text-neutral-100'><EllipsisVertical className='size-4' /></button> </TableCell>
                    </TableRow>

                  ))}

                </TableBody>
              </Table>
            </div>
          </div>}
        </TabsPanel>





        <TabsPanel value="val-2">


          {loading ? <div className='flex items-center justify-center h-100 w-220'> <Spinner /> </div> : <div>
            <div className=' border-red-300  mt-10'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invitee</TableHead>
                    <TableHead>Invited by</TableHead>
                    <TableHead className="">Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className='text-foreground'>

                  {invitations.map((invitation, idx) => (

                    <TableRow>
                      <TableCell className=""> {invitation.invitedUser} </TableCell>
                      <TableCell> {invitation.invitedBy} </TableCell>
                      <TableCell className="">
                        {capitalizeFirst(invitation.status)}
                      </TableCell>
                      <TableCell> <button className='cursor-pointer text-neutral-100'><EllipsisVertical className='size-4' /></button> </TableCell>
                    </TableRow>

                  ))}

                </TableBody>
              </Table>
            </div>
          </div>}
        </TabsPanel>
      </Tabs>


    </div>
  )
}

export default Members