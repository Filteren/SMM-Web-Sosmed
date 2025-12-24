import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const serviceId = parseInt(id);

        if (isNaN(serviceId)) {
            return NextResponse.json({ error: "Invalid service ID" }, { status: 400 });
        }

        const service = await prisma.service.findUnique({
            where: { id: serviceId },
            include: {
                labels: { include: { label: true } },
                tags: { include: { tag: true } },
            },
        });

        if (!service) {
            return NextResponse.json({ error: "Service not found" }, { status: 404 });
        }

        return NextResponse.json({
            ...service,
            rateAsli: service.rateAsli.toString(),
            rateJual: service.rateJual.toString(),
        });
    } catch (error) {
        console.error("Error fetching service:", error);
        return NextResponse.json({ error: "Failed to fetch service" }, { status: 500 });
    }
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();

        if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
        const serviceId = parseInt(id);

        if (isNaN(serviceId)) {
            return NextResponse.json({ error: "Invalid service ID" }, { status: 400 });
        }

        const body = await request.json();

        const {
            name,
            rateJual,
            description,
            averageTime,
            labelIds,
            tagIds,
            customNotes,
            minOrder,
            maxOrder,
            isFeatured,
            isActive,
        } = body;

        // Build update data dynamically
        const updateData: Record<string, unknown> = {};

        if (name !== undefined) updateData.name = name;
        if (rateJual !== undefined) updateData.rateJual = parseFloat(rateJual);
        if (description !== undefined) updateData.description = description || null;
        if (averageTime !== undefined) updateData.averageTime = averageTime || null;
        if (customNotes !== undefined) updateData.customNotes = customNotes;
        if (minOrder !== undefined) updateData.minOrder = parseInt(minOrder);
        if (maxOrder !== undefined) updateData.maxOrder = parseInt(maxOrder);
        if (isFeatured !== undefined) updateData.isFeatured = isFeatured;
        if (isActive !== undefined) updateData.isActive = isActive;

        // Update service
        const updatedService = await prisma.service.update({
            where: { id: serviceId },
            data: updateData,
        });

        // Update labels if provided
        if (Array.isArray(labelIds)) {
            // Delete existing labels
            await prisma.serviceLabelOnService.deleteMany({
                where: { serviceId },
            });

            // Create new labels
            if (labelIds.length > 0) {
                await prisma.serviceLabelOnService.createMany({
                    data: labelIds.map((labelId: number) => ({
                        serviceId,
                        labelId,
                    })),
                });
            }
        }

        // Update tags if provided
        if (Array.isArray(tagIds)) {
            // Delete existing tags
            await prisma.serviceTagOnService.deleteMany({
                where: { serviceId },
            });

            // Create new tags
            if (tagIds.length > 0) {
                await prisma.serviceTagOnService.createMany({
                    data: tagIds.map((tagId: number) => ({
                        serviceId,
                        tagId,
                    })),
                });
            }
        }

        return NextResponse.json({
            ...updatedService,
            rateAsli: updatedService.rateAsli.toString(),
            rateJual: updatedService.rateJual.toString(),
        });
    } catch (error) {
        console.error("Error updating service:", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            { error: "Failed to update service", details: errorMessage },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();

        if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
        const serviceId = parseInt(id);

        if (isNaN(serviceId)) {
            return NextResponse.json({ error: "Invalid service ID" }, { status: 400 });
        }

        // Check if service exists
        const service = await prisma.service.findUnique({
            where: { id: serviceId },
        });

        if (!service) {
            return NextResponse.json({ error: "Service not found" }, { status: 404 });
        }

        // Delete related records first
        await prisma.serviceLabelOnService.deleteMany({
            where: { serviceId },
        });

        await prisma.serviceTagOnService.deleteMany({
            where: { serviceId },
        });

        // Delete the service
        await prisma.service.delete({
            where: { id: serviceId },
        });

        return NextResponse.json({ success: true, message: "Service deleted" });
    } catch (error) {
        console.error("Error deleting service:", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            { error: "Failed to delete service", details: errorMessage },
            { status: 500 }
        );
    }
}
