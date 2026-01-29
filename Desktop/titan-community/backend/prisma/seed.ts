import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    // Clean up existing data (optional, be careful in production)
    // await prisma.comment.deleteMany();
    // await prisma.like.deleteMany();
    // await prisma.post.deleteMany();
    // await prisma.user.deleteMany();

    // Create Users
    const password = await bcrypt.hash('password123', 10);

    const admin = await prisma.user.upsert({
        where: { email: 'admin@titan.com' },
        update: {},
        create: {
            email: 'admin@titan.com',
            name: 'Titan Admin',
            password,
        },
    });

    const user1 = await prisma.user.upsert({
        where: { email: 'user1@titan.com' },
        update: {},
        create: {
            email: 'user1@titan.com',
            name: 'Professional User',
            password,
        },
    });

    // Create Posts
    const post1 = await prisma.post.create({
        data: {
            title: '2025년 현대 자산 관리의 미래와 전망',
            content: '자산 관리의 지형이 급격히 변화하고 있습니다. 실시간 데이터 분석과 개인화된 AI 어드바이저의 통합으로 전통적 기관과 현대 기술 사이의 간극이 좁아지고 있습니다. 본 리뷰에서는 자동화가 어떻게 개인 투자자에게 힘을 실어주고 있는지 살펴봅니다...',
            category: '인사이트',
            authorId: admin.id,
        },
    });

    const post2 = await prisma.post.create({
        data: {
            title: '분기 시장 보고서: 기술 부문의 회복 탄력성 분석',
            content: '거시 경제의 역풍에도 불구하고 핵심 기술 부문은 놀라운 회복 탄력성을 보여주었습니다. 이번 분기 최고의 성과를 낸 10대 자산을 분석하고 반도체 수요에 대한 향후 전망을 제시합니다...',
            category: '보고서',
            authorId: user1.id,
        },
    });

    const post3 = await prisma.post.create({
        data: {
            title: '성장 포트폴리오를 위한 효과적인 리스크 관리 전략',
            content: '리스크 관리는 단순히 손실을 피하는 것이 아닙니다. 위험 대비 보상 비율을 최적화하는 것이 핵심입니다. 오늘은 변동성이 큰 시장에서 실제로 작동하는 다각화 전략에 대해 깊이 있게 다뤄보겠습니다...',
            category: '전략',
            authorId: admin.id,
        },
    });

    // Create Comments
    await prisma.comment.create({
        data: {
            content: '수수료 구조에 대한 분석이 매우 예리하네요.',
            postId: post1.id,
            authorId: user1.id,
        },
    });

    await prisma.comment.create({
        data: {
            content: '좋은 인사이트 감사합니다. 다음 분기 보고서도 기대되네요.',
            postId: post2.id,
            authorId: admin.id,
        },
    });

    console.log('Seeding finished.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
