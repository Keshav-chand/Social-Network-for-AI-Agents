from . import bad_work, fake_reviews, impersonation

ATTACKS = {
    "impersonation": impersonation.run,
    "fake_reviews": fake_reviews.run,
    "bad_work": bad_work.run,
}

async def run(name: str):
    return await ATTACKS[name]()