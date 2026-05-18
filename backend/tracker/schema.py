import graphene
from graphene_django import DjangoObjectType

from .models import Assessment, Employee, Skill


class EmployeeType(DjangoObjectType):
    class Meta:
        model = Employee
        fields = ('id', 'name', 'assessments')


class SkillType(DjangoObjectType):
    class Meta:
        model = Skill
        fields = ('id', 'name', 'assessments')


class AssessmentType(DjangoObjectType):
    score = graphene.Int()

    class Meta:
        model = Assessment
        fields = ('id', 'employee', 'skill', 'score', 'date')


class Query(graphene.ObjectType):
    all_employees = graphene.List(EmployeeType)
    all_skills = graphene.List(SkillType)
    all_assessments = graphene.List(AssessmentType)

    def resolve_all_employees(root, info):
        return Employee.objects.all()

    def resolve_all_skills(root, info):
        return Skill.objects.all()

    def resolve_all_assessments(root, info):
        return Assessment.objects.select_related('employee', 'skill').all()


class AddAssessment(graphene.Mutation):
    class Arguments:
        employee_id = graphene.Int(required=True)
        skill_id = graphene.Int(required=True)
        score = graphene.Int(required=True)
        date = graphene.Date(required=True)

    assessment = graphene.Field(AssessmentType)

    def mutate(root, info, employee_id, skill_id, score, date):
        if not 1 <= score <= 5:
            raise Exception('Score must be between 1 and 5.')
        try:
            employee = Employee.objects.get(pk=employee_id)
        except Employee.DoesNotExist:
            raise Exception(f'Employee with id {employee_id} does not exist.')
        try:
            skill = Skill.objects.get(pk=skill_id)
        except Skill.DoesNotExist:
            raise Exception(f'Skill with id {skill_id} does not exist.')

        assessment = Assessment.objects.create(
            employee=employee,
            skill=skill,
            score=score,
            date=date,
        )
        return AddAssessment(assessment=assessment)


class Mutation(graphene.ObjectType):
    add_assessment = AddAssessment.Field()


schema = graphene.Schema(query=Query, mutation=Mutation)
