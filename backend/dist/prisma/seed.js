"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Seeding database...');
    const hash = (pw) => bcrypt.hashSync(pw, 10);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@creconnect.com' },
        update: {},
        create: {
            email: 'admin@creconnect.com',
            passwordHash: hash('Admin@123'),
            role: client_1.Role.ADMIN,
            status: client_1.AccountStatus.APPROVED,
            isEmailVerified: true,
        },
    });
    const brand1User = await prisma.user.upsert({
        where: { email: 'techwave@creconnect.com' },
        update: {},
        create: {
            email: 'techwave@creconnect.com',
            passwordHash: hash('Brand@123'),
            role: client_1.Role.BRAND,
            status: client_1.AccountStatus.APPROVED,
            isEmailVerified: true,
            brandProfile: {
                create: {
                    companyName: 'TechWave',
                    industry: 'Technology',
                    description: 'Cutting-edge consumer tech products.',
                    isVerified: true,
                    budgetMin: 50000,
                    budgetMax: 500000,
                    location: 'Karachi, Pakistan',
                    metrics: { create: { totalCampaigns: 5, activeCampaigns: 2, totalSpend: 280000, totalReach: 1200000, avgEngagement: 4.2, completedCollabs: 8 } },
                },
            },
        },
    });
    await prisma.user.upsert({
        where: { email: 'fashionhub@creconnect.com' },
        update: {},
        create: {
            email: 'fashionhub@creconnect.com',
            passwordHash: hash('Brand@123'),
            role: client_1.Role.BRAND,
            status: client_1.AccountStatus.APPROVED,
            isEmailVerified: true,
            brandProfile: {
                create: {
                    companyName: 'Fashion Hub',
                    industry: 'Fashion',
                    description: 'Pakistan\'s premier fashion destination.',
                    isVerified: true,
                    budgetMin: 20000,
                    budgetMax: 200000,
                    location: 'Lahore, Pakistan',
                    metrics: { create: { totalCampaigns: 3, activeCampaigns: 1, totalSpend: 120000, totalReach: 800000, avgEngagement: 5.1, completedCollabs: 6 } },
                },
            },
        },
    });
    await prisma.user.upsert({
        where: { email: 'laiba@creconnect.com' },
        update: {},
        create: {
            email: 'laiba@creconnect.com',
            passwordHash: hash('Creator@123'),
            role: client_1.Role.CREATOR,
            status: client_1.AccountStatus.APPROVED,
            isEmailVerified: true,
            creatorProfile: {
                create: {
                    displayName: 'Laiba Khan',
                    username: 'laibakhan',
                    niche: 'Fashion & Lifestyle',
                    bio: 'Fashion creator sharing daily style inspiration.',
                    location: 'Karachi, Pakistan',
                    isVerified: true,
                    rating: 4.8,
                    ratingCount: 24,
                    platforms: {
                        create: [
                            { platform: client_1.Platform.INSTAGRAM, handle: '@laibakhan', url: 'https://instagram.com/laibakhan', followerCount: 355000, engagementRate: 8.0, isConnected: true },
                            { platform: client_1.Platform.TIKTOK, handle: '@laibakhan', url: 'https://tiktok.com/laibakhan', followerCount: 120000, engagementRate: 9.2, isConnected: true },
                        ],
                    },
                    metrics: { create: { totalFollowers: 475000, avgEngagementRate: 8.0, totalCollaborations: 18, completedCollabs: 17, totalEarnings: 245000, authenticityScore: 88 } },
                },
            },
        },
    });
    await prisma.user.upsert({
        where: { email: 'john@creconnect.com' },
        update: {},
        create: {
            email: 'john@creconnect.com',
            passwordHash: hash('Creator@123'),
            role: client_1.Role.CREATOR,
            status: client_1.AccountStatus.APPROVED,
            isEmailVerified: true,
            creatorProfile: {
                create: {
                    displayName: 'John Freak',
                    username: 'johnfreak',
                    niche: 'Gaming',
                    bio: 'Professional gaming content creator and streamer.',
                    location: 'Islamabad, Pakistan',
                    isVerified: true,
                    rating: 4.5,
                    ratingCount: 18,
                    platforms: {
                        create: [
                            { platform: client_1.Platform.YOUTUBE, handle: 'JohnFreak', url: 'https://youtube.com/johnfreak', followerCount: 301000, engagementRate: 7.5, isConnected: true },
                        ],
                    },
                    metrics: { create: { totalFollowers: 301000, avgEngagementRate: 7.5, totalCollaborations: 12, completedCollabs: 11, totalEarnings: 180000, authenticityScore: 91 } },
                },
            },
        },
    });
    await prisma.user.upsert({
        where: { email: 'ayesha@creconnect.com' },
        update: {},
        create: {
            email: 'ayesha@creconnect.com',
            passwordHash: hash('Creator@123'),
            role: client_1.Role.CREATOR,
            status: client_1.AccountStatus.APPROVED,
            isEmailVerified: true,
            creatorProfile: {
                create: {
                    displayName: 'Ayesha Hussain',
                    username: 'ayeshahussain',
                    niche: 'Beauty & Lifestyle',
                    bio: 'Beauty blogger and skincare enthusiast.',
                    location: 'Lahore, Pakistan',
                    isVerified: true,
                    rating: 4.7,
                    ratingCount: 31,
                    platforms: {
                        create: [
                            { platform: client_1.Platform.INSTAGRAM, handle: '@ayeshahussain', url: 'https://instagram.com/ayeshahussain', followerCount: 255000, engagementRate: 8.0, isConnected: true },
                            { platform: client_1.Platform.TIKTOK, handle: '@ayeshahussain', url: 'https://tiktok.com/ayeshahussain', followerCount: 98000, engagementRate: 10.1, isConnected: true },
                        ],
                    },
                    metrics: { create: { totalFollowers: 353000, avgEngagementRate: 8.8, totalCollaborations: 22, completedCollabs: 21, totalEarnings: 310000, authenticityScore: 85 } },
                },
            },
        },
    });
    const brand1Profile = await prisma.brandProfile.findFirst({ where: { user: { email: 'techwave@creconnect.com' } } });
    if (brand1Profile) {
        await prisma.campaign.upsert({
            where: { id: 'seed-campaign-1' },
            update: {},
            create: {
                id: 'seed-campaign-1',
                brandId: brand1Profile.id,
                title: 'Summer Tech Launch',
                description: 'Promote our new smart home devices to tech-savvy audiences.',
                niche: 'Technology',
                platforms: [client_1.Platform.INSTAGRAM, client_1.Platform.YOUTUBE],
                budgetMin: 50000,
                budgetMax: 150000,
                currency: 'PKR',
                deadline: new Date('2026-09-30'),
                contentType: client_1.ContentType.SPONSORED_POST,
                requirements: 'Creator must have 100K+ followers. Tech or gadget niche preferred.',
                deliverables: ['1 Instagram post', '1 Instagram Story', '1 YouTube mention'],
                status: client_1.CampaignStatus.PUBLISHED,
                publishedAt: new Date(),
            },
        });
    }
    console.log('✅ Seed complete.');
    console.log('\nTest accounts:');
    console.log('  Admin:   admin@creconnect.com / Admin@123');
    console.log('  Brand:   techwave@creconnect.com / Brand@123');
    console.log('  Creator: laiba@creconnect.com / Creator@123');
}
main()
    .catch((e) => { console.error(e); process.exit(1); })
    .finally(() => prisma.$disconnect());
//# sourceMappingURL=seed.js.map