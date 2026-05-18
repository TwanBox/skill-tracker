from django.core.management.base import BaseCommand
from tracker.models import Employee, Skill, Assessment
from datetime import date, timedelta
import random


class Command(BaseCommand):
    help = 'Populate database with sample data'

    def handle(self, *args, **kwargs):
        # Clear existing data
        Assessment.objects.all().delete()
        Employee.objects.all().delete()
        Skill.objects.all().delete()

        # Create employees
        employees = [
            Employee.objects.create(name='Alice Johnson'),
            Employee.objects.create(name='Bob Smith'),
            Employee.objects.create(name='Charlie Davis'),
            Employee.objects.create(name='Diana Wilson'),
        ]

        # Create skills
        skills = [
            Skill.objects.create(name='Python'),
            Skill.objects.create(name='JavaScript'),
            Skill.objects.create(name='React'),
            Skill.objects.create(name='Django'),
            Skill.objects.create(name='GraphQL'),
        ]

        # Create assessments with varying scores
        base_date = date.today() - timedelta(days=30)
        
        for employee in employees:
            for skill in skills:
                num_assessments = random.randint(1, 3)
                for i in range(num_assessments):
                    assessment_date = base_date + timedelta(days=random.randint(0, 30))
                    score = random.randint(1, 5)
                    Assessment.objects.create(
                        employee=employee,
                        skill=skill,
                        score=score,
                        date=assessment_date
                    )

        self.stdout.write(self.style.SUCCESS('Successfully populated database'))
        self.stdout.write(f'Created {Employee.objects.count()} employees')
        self.stdout.write(f'Created {Skill.objects.count()} skills')
        self.stdout.write(f'Created {Assessment.objects.count()} assessments')